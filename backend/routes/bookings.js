const express = require('express');
const Booking = require('../models/Booking');
const Tournament = require('../models/Tournament');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get user's bookings
router.get('/my-bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('tournamentId', 'name date entryFee status')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single booking
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('tournamentId', 'name date entryFee status');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking or is admin
    if (booking.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking (after payment)
router.post('/', auth, async (req, res) => {
  try {
    const { tournamentId, paymentId, amount, nftTokenId, nftContractAddress } = req.body;

    // Check if tournament exists and is available
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    if (tournament.status !== 'upcoming') {
      return res.status(400).json({ message: 'Tournament is not available for booking' });
    }

    if (tournament.currentParticipants >= tournament.maxParticipants) {
      return res.status(400).json({ message: 'Tournament is full' });
    }

    // Check if user already has a booking for this tournament
    const existingBooking = await Booking.findOne({
      userId: req.user._id,
      tournamentId: tournamentId
    });

    if (existingBooking) {
      return res.status(400).json({ message: 'You already have a booking for this tournament' });
    }

    // Generate NFT ticket ID (placeholder)
    const nftTicketId = `TICKET-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Create booking
    const booking = new Booking({
      userId: req.user._id,
      tournamentId,
      nftTicketId,
      nftTokenId: nftTokenId || null,
      nftContractAddress: nftContractAddress || '',
      paymentId,
      amount,
      status: 'paid',
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${nftTicketId}`
    });

    await booking.save();

    // Update tournament participants
    tournament.currentParticipants += 1;
    tournament.participants.push(req.user._id);
    await tournament.save();

    await booking.populate('tournamentId', 'name date entryFee status');

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update booking status (for refunds)
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status, refundAmount, refundId } = req.body;

    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Only admin can update booking status
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update booking status' });
    }

    booking.status = status;
    if (refundAmount) booking.refundAmount = refundAmount;
    if (refundId) booking.refundId = refundId;

    await booking.save();

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    // Check if admin is approved (only for regular admins)
    if (req.user.role === 'admin' && req.user.adminStatus !== 'approved') {
      return res.status(403).json({ message: 'Admin access pending approval.' });
    }

    const bookings = await Booking.find()
      .populate('userId', 'name email')
      .populate({
        path: 'tournamentId',
        select: 'name date entryFee status prizePool createdBy',
        populate: {
          path: 'createdBy',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
