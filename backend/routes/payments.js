const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_your_key_id_here',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'your_razorpay_key_secret_here'
});

// Create order (Mock for development)
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR', tournamentId } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    // Mock order for development
    const mockOrder = {
      id: `order_mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      amount: amount * 100, // Convert to paise
      currency,
      receipt: `tournament_${tournamentId}_${Date.now()}`,
      status: 'created',
      created_at: Date.now(),
      notes: {
        tournamentId,
        userId: req.user._id.toString()
      }
    };

    console.log('Mock order created:', mockOrder.id);

    res.json({
      message: 'Mock order created successfully (Development Mode)',
      order: mockOrder
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  }
});

// Verify payment (Mock for development)
router.post('/verify-payment', auth, async (req, res) => {
  try {
    const { orderId, paymentId, signature, tournamentId, amount } = req.body;

    // Mock payment verification for development
    const mockPaymentId = paymentId || `pay_mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('Mock payment verified:', mockPaymentId);

    // Payment verified successfully (mock)
    res.json({
      message: 'Mock payment verified successfully (Development Mode)',
      paymentId: mockPaymentId,
      orderId,
      tournamentId,
      amount
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

// Get payment details
router.get('/:paymentId', auth, async (req, res) => {
  try {
    const payment = await razorpay.payments.fetch(req.params.paymentId);

    res.json({
      message: 'Payment details retrieved',
      payment
    });
  } catch (error) {
    console.error('Get payment error:', error);
    res.status(500).json({ message: 'Failed to retrieve payment details' });
  }
});

// Create refund (mock for prelims)
router.post('/refund', auth, async (req, res) => {
  try {
    const { paymentId, amount } = req.body;

    // For prelims, we'll mock the refund process
    // In production, you would use: await razorpay.payments.refund(paymentId, { amount: amount * 100 });

    const mockRefundId = `rfnd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    res.json({
      message: 'Refund processed successfully (Mock)',
      refundId: mockRefundId,
      paymentId,
      amount,
      status: 'processed'
    });
  } catch (error) {
    console.error('Refund error:', error);
    res.status(500).json({ message: 'Refund failed' });
  }
});

// Get Razorpay key for frontend
router.get('/key', (req, res) => {
  res.json({
    key: process.env.RAZORPAY_KEY_ID || 'rzp_test_your_key_id_here'
  });
});

module.exports = router;
