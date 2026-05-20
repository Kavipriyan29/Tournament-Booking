const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { auth } = require('../middleware/auth');
const Team = require('../models/Team');
const Tournament = require('../models/Tournament');
const blockchainService = require('../services/blockchainService');

const router = express.Router();

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_your_key_id_here',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'your_razorpay_key_secret_here'
});

// Create team payment order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { teamId, amount, currency = 'INR' } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    // Find team and check if user is captain
    const team = await Team.findById(teamId).populate('tournamentId');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is team captain
    if (team.captain.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only team captain can make payment' });
    }

    // Check if team is complete
    if (!team.isComplete()) {
      return res.status(400).json({ message: 'Team is not complete' });
    }

    // Check if team has already paid
    if (team.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Team has already paid' });
    }

    // Check if tournament is still open
    if (team.tournamentId.status !== 'upcoming') {
      return res.status(400).json({ message: 'Tournament is no longer accepting registrations' });
    }

    // Mock order for development
    const mockOrder = {
      id: `order_team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount: amount * 100, // Convert to paise
      currency,
      receipt: `team_${teamId}_${Date.now()}`,
      status: 'created',
      created_at: Date.now(),
      notes: {
        teamId,
        tournamentId: team.tournamentId._id.toString()
      }
    };

    console.log('Mock team order created:', mockOrder.id);

    res.json({
      message: 'Mock team order created successfully (Development Mode)',
      order: mockOrder
    });
  } catch (error) {
    console.error('Create team order error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// Verify team payment
router.post('/verify-payment', auth, async (req, res) => {
  try {
    const { orderId, paymentId, signature, teamId, amount } = req.body;

    // Find team and check if user is captain
    const team = await Team.findById(teamId).populate('tournamentId');
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is team captain
    if (team.captain.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only team captain can verify payment' });
    }

    // Mock payment verification for development
    const mockPaymentId = paymentId || `pay_team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('Mock team payment verified:', mockPaymentId);

    // Update team payment status
    team.paymentStatus = 'paid';
    team.paymentId = mockPaymentId;
    team.amount = amount;
    
    // Mint NFT ticket if blockchain is configured
    let nftInfo = null;
    if (blockchainService.isConfigured()) {
      try {
        const nftResult = await blockchainService.mintTeamTicket(
          team._id.toString(),
          team.tournamentId._id.toString(),
          team.name,
          team.teamCode,
          req.user.walletAddress || '0x0000000000000000000000000000000000000000', // Use user's wallet address or default
          amount
        );
        
        if (nftResult.success) {
          team.nftTicketId = nftResult.tokenId;
          team.nftTokenId = nftResult.tokenId;
          team.nftContractAddress = process.env.NFT_CONTRACT_ADDRESS;
          nftInfo = {
            tokenId: nftResult.tokenId,
            transactionHash: nftResult.transactionHash,
            metadataURI: nftResult.metadataURI
          };
        }
      } catch (error) {
        console.error('NFT minting failed for team:', error);
        // Continue with payment even if NFT minting fails
      }
    }
    
    await team.save();

    // Update tournament current teams count
    const tournament = team.tournamentId;
    tournament.currentTeams += 1;
    await tournament.save();

    // Payment verified successfully (mock)
    res.json({
      message: 'Mock team payment verified successfully (Development Mode)',
      paymentId: mockPaymentId,
      orderId,
      teamId,
      amount,
      nftInfo: nftInfo
    });
  } catch (error) {
    console.error('Verify team payment error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// Get team payment details
router.get('/:teamId', auth, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId);
    
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is part of this team
    if (!team.hasMember(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      message: 'Team payment details retrieved',
      payment: {
        paymentId: team.paymentId,
        amount: team.amount,
        status: team.paymentStatus,
        createdAt: team.createdAt
      }
    });
  } catch (error) {
    console.error('Get team payment error:', error);
    res.status(500).json({ message: 'Failed to retrieve payment details' });
  }
});

// Create team refund (mock for prelims)
router.post('/refund', auth, async (req, res) => {
  try {
    const { teamId, amount } = req.body;

    // Find team
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is team captain
    if (team.captain.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only team captain can request refund' });
    }

    // For prelims, we'll mock the refund process
    const mockRefundId = `rfnd_team_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Update team payment status
    team.paymentStatus = 'refunded';
    await team.save();

    res.json({
      message: 'Team refund processed successfully (Mock)',
      refundId: mockRefundId,
      teamId,
      amount,
      status: 'processed'
    });
  } catch (error) {
    console.error('Team refund error:', error);
    res.status(500).json({ message: 'Refund failed' });
  }
});

module.exports = router;
