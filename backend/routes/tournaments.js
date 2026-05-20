const express = require('express');
const Tournament = require('../models/Tournament');
const Booking = require('../models/Booking');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all tournaments (public route)
router.get('/', async (req, res) => {
  try {
    const tournaments = await Tournament.find()
      .populate('createdBy', 'name email')
      .sort({ date: 1 });
    const tournamentsData = tournaments.map(tournament => {
      const tournamentData = tournament.toObject();
      tournamentData.isTeamTournament = tournament.isTeamTournament();
      tournamentData.getAvailableSlots = tournament.getAvailableSlots();
      tournamentData.isFull = tournament.isFull();
      return tournamentData;
    });

    res.json(tournamentsData);
  } catch (error) {
    console.error('Get tournaments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('participants', 'name email');

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Add computed properties for frontend
    const tournamentData = tournament.toObject();
    tournamentData.isTeamTournament = tournament.isTeamTournament();
    tournamentData.getAvailableSlots = tournament.getAvailableSlots();
    tournamentData.isFull = tournament.isFull();

    res.json(tournamentData);
  } catch (error) {
    console.error('Get tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create tournament (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, description, date, entryFee, maxParticipants, teamSize, maxTeams, manualPrizePool, useManualPrizePool } = req.body;

    const tournament = new Tournament({
      name,
      description,
      date: new Date(date),
      entryFee,
      maxParticipants,
      teamSize: teamSize || 1,
      maxTeams: maxTeams || 0,
      manualPrizePool: manualPrizePool || 0,
      useManualPrizePool: useManualPrizePool || false,
      createdBy: req.user._id
    });

    await tournament.save();
    await tournament.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Tournament created successfully',
      tournament
    });
  } catch (error) {
    console.error('Create tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update tournament (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (tournament.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this tournament' });
    }

    const { name, description, date, entryFee, maxParticipants, teamSize, maxTeams, status, manualPrizePool, useManualPrizePool } = req.body;

    tournament.name = name || tournament.name;
    tournament.description = description || tournament.description;
    tournament.date = date ? new Date(date) : tournament.date;
    tournament.entryFee = entryFee || tournament.entryFee;
    tournament.maxParticipants = maxParticipants || tournament.maxParticipants;
    tournament.teamSize = teamSize !== undefined ? teamSize : tournament.teamSize;
    tournament.maxTeams = maxTeams !== undefined ? maxTeams : tournament.maxTeams;
    tournament.status = status || tournament.status;
    tournament.manualPrizePool = manualPrizePool !== undefined ? manualPrizePool : tournament.manualPrizePool;
    tournament.useManualPrizePool = useManualPrizePool !== undefined ? useManualPrizePool : tournament.useManualPrizePool;

    await tournament.save();
    await tournament.populate('createdBy', 'name email');

    res.json({
      message: 'Tournament updated successfully',
      tournament
    });
  } catch (error) {
    console.error('Update tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel tournament (admin only)
router.post('/:id/cancel', adminAuth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (tournament.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this tournament' });
    }

    tournament.status = 'cancelled';
    await tournament.save();

    // Update all bookings to refunded status
    await Booking.updateMany(
      { tournamentId: tournament._id, status: 'paid' },
      { status: 'refunded' }
    );

    res.json({
      message: 'Tournament cancelled successfully. Refunds will be processed.',
      tournament
    });
  } catch (error) {
    console.error('Cancel tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get tournament participants (admin only)
router.get('/:id/participants', adminAuth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Only tournament creator can view participants
    if (tournament.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view participants' });
    }

    if (tournament.isTeamTournament()) {
      // For team tournaments, get teams
      const Team = require('../models/Team');
      const teams = await Team.find({ tournamentId: tournament._id, paymentStatus: 'paid' })
        .populate('captain members', 'name email');

      res.json({
        tournament: tournament.name,
        type: 'team',
        teams: teams
      });
    } else {
      // For individual tournaments, get individual bookings
      const bookings = await Booking.find({ tournamentId: tournament._id, status: 'paid' })
        .populate('userId', 'name email');

      res.json({
        tournament: tournament.name,
        type: 'individual',
        participants: bookings
      });
    }
  } catch (error) {
    console.error('Get participants error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete tournament (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Only tournament creator can delete tournament
    if (tournament.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this tournament' });
    }

    // Delete associated bookings
    await Booking.deleteMany({ tournamentId: tournament._id });

    await Tournament.findByIdAndDelete(req.params.id);

    res.json({ message: 'Tournament deleted successfully' });
  } catch (error) {
    console.error('Delete tournament error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
