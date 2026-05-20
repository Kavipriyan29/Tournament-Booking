const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Cashfree configuration from environment variables
const CASHFREE_CONFIG = {
  appId: process.env.CASHFREE_APP_ID,
  secretKey: process.env.CASHFREE_SECRET_KEY,
  baseUrl: process.env.CASHFREE_BASE_URL || 'https://sandbox.cashfree.com/pg',
  returnUrl: process.env.CASHFREE_RETURN_URL,
  notifyUrl: process.env.CASHFREE_NOTIFY_URL
};

// Check if credentials are for production (cfsk_ma_prod_)
if (CASHFREE_CONFIG.secretKey.includes('cfsk_ma_prod_')) {
  console.warn('⚠️  WARNING: You are using PRODUCTION credentials in SANDBOX mode!');
  console.warn('🔧 This will cause authentication failures.');
  console.warn('📝 Please get your SANDBOX credentials from:');
  console.warn('   1. Go to merchant.cashfree.com');
  console.warn('   2. Switch to SANDBOX mode');
  console.warn('   3. Get your sandbox App ID and Secret Key');
} else if (CASHFREE_CONFIG.secretKey.includes('cfsk_ma_test_')) {
  console.log('✅ Using SANDBOX credentials - Perfect for testing!');
}

// Log successful configuration
console.log('✅ Cashfree sandbox credentials configured successfully');
console.log('🔧 App ID:', CASHFREE_CONFIG.appId);
console.log('🔧 Base URL:', CASHFREE_CONFIG.baseUrl);
console.log('🔧 Return URL:', CASHFREE_CONFIG.returnUrl);

// Create Cashfree order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR', tournamentId, customerDetails } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid amount' });
    }

    // Cashfree requires minimum amount of 1.00
    if (amount < 1.00) {
      return res.status(400).json({ message: 'Minimum amount is ₹1.00' });
    }

    console.log('🚀 Creating Cashfree sandbox order...');

    // Real Cashfree API call
    const orderData = {
      order_id: `tournament_${tournamentId}_${Date.now()}`,
      order_amount: parseFloat(amount).toFixed(2),
      order_currency: currency,
      customer_details: {
        customer_id: req.user._id.toString(),
        customer_name: customerDetails?.name || req.user.name,
        customer_email: customerDetails?.email || req.user.email,
        customer_phone: customerDetails?.phone || '9876543210'
      },
      order_meta: {
        return_url: CASHFREE_CONFIG.returnUrl,
        notify_url: CASHFREE_CONFIG.notifyUrl
      }
    };

    console.log('Creating Cashfree order with data:', JSON.stringify(orderData, null, 2));
    console.log('Using config:', {
      baseUrl: CASHFREE_CONFIG.baseUrl,
      appId: CASHFREE_CONFIG.appId,
      secretKey: CASHFREE_CONFIG.secretKey.substring(0, 10) + '...'
    });
    console.log('Making request to:', `${CASHFREE_CONFIG.baseUrl}/orders`);

    const response = await axios.post(`${CASHFREE_CONFIG.baseUrl}/orders`, orderData, {
      headers: {
        'x-client-secret': CASHFREE_CONFIG.secretKey,
        'x-client-id': CASHFREE_CONFIG.appId,
        'x-api-version': '2022-09-01',
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    console.log('Cashfree order created successfully:', response.data);

    // Extract the payment_session_id from the response
    const orderResponse = response.data;
    const paymentSessionId = orderResponse.payment_session_id || orderResponse.paymentSessionId;
    
    if (!paymentSessionId) {
      console.error('No payment_session_id found in Cashfree response:', orderResponse);
      return res.status(500).json({
        message: 'Invalid response from Cashfree - missing payment_session_id',
        response: orderResponse
      });
    }

    res.json({
      message: 'Order created successfully',
      order: {
        order_id: orderResponse.order_id,
        payment_session_id: paymentSessionId,
        order_amount: orderResponse.order_amount,
        order_currency: orderResponse.order_currency,
        ...orderResponse
      }
    });
  } catch (error) {
    console.error('Create order error details:');
    console.error('Error message:', error.message);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    console.error('Error headers:', error.response?.headers);
    
    res.status(500).json({ 
      message: 'Failed to create order',
      error: error.response?.data || error.message,
      details: {
        status: error.response?.status,
        statusText: error.response?.statusText,
        url: error.config?.url
      }
    });
  }
});

// Get order payments
router.get('/order/:orderId/payments', auth, async (req, res) => {
  try {
    const { orderId } = req.params;

    console.log('🚀 Creating Cashfree sandbox order...');

          // Real Cashfree API call
          const response = await axios.get(`${CASHFREE_CONFIG.baseUrl}/orders/${orderId}/payments`, {
            headers: {
              'x-client-secret': CASHFREE_CONFIG.secretKey,
              'x-client-id': CASHFREE_CONFIG.appId,
              'x-api-version': '2022-09-01',
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            }
          });

    res.json({
      message: 'Order payments retrieved',
      payments: response.data
    });
  } catch (error) {
    console.error('Get order payments error:', error.response?.data || error.message);
    res.status(500).json({ 
      message: 'Failed to retrieve order payments',
      error: error.response?.data || error.message
    });
  }
});

// Webhook handler
router.post('/webhook', async (req, res) => {
  try {
    const { type, data } = req.body;

    console.log('Cashfree webhook received:', { type, data });

    // Handle different webhook types
    switch (type) {
      case 'PAYMENT_SUCCESS_WEBHOOK':
        console.log('Payment successful:', data);
        // TODO: Update payment status in database
        // TODO: Generate NFT ticket
        break;
      
      case 'PAYMENT_FAILED_WEBHOOK':
        console.log('Payment failed:', data);
        // TODO: Handle payment failure
        break;
      
      case 'PAYMENT_USER_DROPPED_WEBHOOK':
        console.log('Payment user dropped:', data);
        // TODO: Handle user dropped payment
        break;
      
      default:
        console.log('Unknown webhook type:', type);
    }

    res.status(200).json({ message: 'Webhook received successfully' });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({ message: 'Webhook processing failed' });
  }
});

// Get Cashfree config for frontend
router.get('/config', (req, res) => {
  res.json({
    appId: CASHFREE_CONFIG.appId,
    baseUrl: CASHFREE_CONFIG.baseUrl,
    returnUrl: CASHFREE_CONFIG.returnUrl
  });
});

module.exports = router;
