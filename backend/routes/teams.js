const express = require('express');
const { auth } = require('../middleware/auth');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const User = require('../models/User');

const router = express.Router();

// Create a new team
router.post('/', auth, async (req, res) => {
  try {
    const { name, tournamentId } = req.body;

    if (!name || !tournamentId) {
      return res.status(400).json({ message: 'Team name and tournament ID are required' });
    }

    // Check if tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    // Check if tournament is team-based
    if (!tournament.isTeamTournament()) {
      return res.status(400).json({ message: 'This tournament is not team-based' });
    }

    // Check if user is already in a team for this tournament
    const existingTeam = await Team.findOne({
      tournamentId,
      $or: [
        { captain: req.user._id },
        { members: req.user._id }
      ]
    });

    if (existingTeam) {
      return res.status(400).json({ 
        message: 'You are already part of a team for this tournament' 
      });
    }

    // Check if tournament is full
    if (tournament.isFull()) {
      return res.status(400).json({ message: 'Tournament is full' });
    }

    // Generate unique team code
    let teamCode;
    let isUnique = false;
    while (!isUnique) {
      teamCode = Team.generateTeamCode();
      const existingCode = await Team.findOne({ teamCode });
      if (!existingCode) {
        isUnique = true;
      }
    }

    // Create team
    const team = new Team({
      name,
      captain: req.user._id,
      members: [req.user._id],
      tournamentId,
      teamCode
    });

    await team.save();

    // Update tournament
    tournament.teams.push(team._id);
    // Don't increment currentTeams here - only when payment is made
    await tournament.save();

    // Populate team data
    await team.populate('captain members tournamentId');

    res.status(201).json({
      message: 'Team created successfully',
      team,
      teamCode
    });
  } catch (error) {
    console.error('Create team error:', error);
    res.status(500).json({ message: 'Failed to create team' });
  }
});

// Join a team using team code
router.post('/join/:teamCode', auth, async (req, res) => {
  try {
    const { teamCode } = req.params;

    // Find team by code
    const team = await Team.findOne({ teamCode }).populate('tournamentId');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is already in a team for this tournament
    const existingTeam = await Team.findOne({
      tournamentId: team.tournamentId._id,
      $or: [
        { captain: req.user._id },
        { members: req.user._id }
      ]
    });

    if (existingTeam) {
      return res.status(400).json({ 
        message: 'You are already part of a team for this tournament' 
      });
    }

    // Check if team is full
    if (team.members.length >= team.tournamentId.teamSize) {
      return res.status(400).json({ message: 'Team is full' });
    }

    // Check if tournament is full
    if (team.tournamentId.isFull()) {
      return res.status(400).json({ message: 'Tournament is full' });
    }

    // Add user to team
    team.members.push(req.user._id);
    await team.save();

    // Populate team data
    await team.populate('captain members tournamentId');

    res.json({
      message: 'Successfully joined team',
      team
    });
  } catch (error) {
    console.error('Join team error:', error);
    res.status(500).json({ message: 'Failed to join team' });
  }
});

// Get user's teams
router.get('/my-teams', auth, async (req, res) => {
  try {
    const teams = await Team.find({
      $or: [
        { captain: req.user._id },
        { members: req.user._id }
      ]
    })
    .populate('captain members tournamentId')
    .sort({ createdAt: -1 });

    res.json({ teams });
  } catch (error) {
    console.error('Get teams error:', error);
    res.status(500).json({ message: 'Failed to fetch teams' });
  }
});

// Get team details
router.get('/:teamId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId)
      .populate('captain members tournamentId');

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is part of this team
    if (!team.hasMember(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ team });
  } catch (error) {
    console.error('Get team error:', error);
    res.status(500).json({ message: 'Failed to fetch team' });
  }
});

// Leave team
router.post('/:teamId/leave', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId).populate('tournamentId');
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is part of this team
    if (!team.hasMember(req.user._id)) {
      return res.status(403).json({ message: 'You are not part of this team' });
    }

    // Check if user is captain
    if (team.isCaptain(req.user._id)) {
      return res.status(400).json({ 
        message: 'Captain cannot leave team. Transfer captaincy or delete team.' 
      });
    }

    // Check if team has made payment
    if (team.paymentStatus === 'paid') {
      return res.status(400).json({ 
        message: 'Cannot leave team after payment. Contact admin for refund.' 
      });
    }

    // Remove user from team
    team.members = team.members.filter(
      member => member._id.toString() !== req.user._id.toString()
    );
    
    await team.save();

    res.json({ message: 'Successfully left team' });
  } catch (error) {
    console.error('Leave team error:', error);
    res.status(500).json({ message: 'Failed to leave team' });
  }
});

// Delete team (captain only)
router.delete('/:teamId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId).populate('tournamentId');
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is captain
    if (!team.isCaptain(req.user._id)) {
      return res.status(403).json({ message: 'Only captain can delete team' });
    }

    // Check if team has made payment
    if (team.paymentStatus === 'paid') {
      return res.status(400).json({ 
        message: 'Cannot delete team after payment. Contact admin for refund.' 
      });
    }

    // Update tournament
    const tournament = team.tournamentId;
    tournament.teams = tournament.teams.filter(
      teamId => teamId.toString() !== team._id.toString()
    );
    tournament.currentTeams -= 1;
    await tournament.save();

    // Delete team
    await Team.findByIdAndDelete(req.params.teamId);

    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    console.error('Delete team error:', error);
    res.status(500).json({ message: 'Failed to delete team' });
  }
});

// Get all teams (admin only)
router.get('/', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const teams = await Team.find()
      .populate('captain members')
      .populate({
        path: 'tournamentId',
        select: 'name date entryFee status prizePool createdBy',
        populate: {
          path: 'createdBy',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json({ teams });
  } catch (error) {
    console.error('Get all teams error:', error);
    res.status(500).json({ message: 'Failed to fetch teams' });
  }
});

// Get tournament teams (admin only)
router.get('/tournament/:tournamentId', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const teams = await Team.find({ tournamentId: req.params.tournamentId })
      .populate('captain members tournamentId')
      .sort({ createdAt: -1 });

    res.json({ teams });
  } catch (error) {
    console.error('Get tournament teams error:', error);
    res.status(500).json({ message: 'Failed to fetch teams' });
  }
});

module.exports = router;
