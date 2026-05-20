import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const PaymentSuccess = () => {
  const [loading, setLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (orderId) {
      verifyPayment();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const createBookingRecord = async (paymentData) => {
    try {
      // Extract tournament ID from order ID (format: tournament_<tournamentId>_<timestamp>)
      const tournamentId = orderId.split('_')[1];
      
      const bookingData = {
        tournamentId: tournamentId,
        paymentId: paymentData.cf_payment_id,
        amount: parseFloat(paymentData.order_amount),
        status: 'paid'
      };

      console.log('Creating booking record:', bookingData);
      
      const response = await axios.post('/api/bookings', bookingData);
      console.log('Booking created successfully:', response.data);
      
    } catch (error) {
      console.error('Error creating booking record:', error);
      // Don't show error to user as payment was successful
    }
  };

  const verifyPayment = async () => {
    try {
      setLoading(true);
      
      console.log('🔍 Verifying payment with Cashfree...');
      
      // Get order payments from Cashfree
      const response = await axios.get(`/api/cashfree-payments/order/${orderId}/payments`);
      const payments = response.data.payments;
      
      if (payments && payments.length > 0) {
        const latestPayment = payments[0];
        console.log('Latest payment data:', latestPayment);
        setPaymentStatus(latestPayment.payment_status);
        setOrderDetails(latestPayment);
        
        if (latestPayment.payment_status === 'SUCCESS') {
          toast.success('Payment successful! Your NFT ticket is being generated...');
          // Create booking record in database
          await createBookingRecord(latestPayment);
          // Refresh the dashboard to show updated payment status
          setTimeout(() => {
            window.location.href = '/dashboard';
          }, 2000);
        } else if (latestPayment.payment_status === 'FAILED') {
          toast.error('Payment failed. Please try again.');
        } else {
          toast.info('Payment is being processed...');
        }
      } else {
        toast.warning('Payment status not found. Please contact support.');
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      toast.error('Failed to verify payment status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      SUCCESS: { variant: 'success', text: '✅ Payment Successful' },
      PENDING: { variant: 'warning', text: '⏳ Payment Pending' },
      FAILED: { variant: 'danger', text: '❌ Payment Failed' },
      CANCELLED: { variant: 'secondary', text: '🚫 Payment Cancelled' }
    };
    
    const config = statusConfig[status] || { variant: 'info', text: '❓ Unknown Status' };
    return <Alert variant={config.variant} className="text-center">{config.text}</Alert>;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Container>
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center">
              <Card.Body>
                <Spinner animation="border" className="mb-3" />
                <h5>Verifying Payment...</h5>
                <p className="text-muted">Please wait while we verify your payment status.</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow">
            <Card.Header className="bg-primary text-white">
              <h4 className="mb-0">🎉 Payment Status</h4>
            </Card.Header>
            <Card.Body>
              {paymentStatus && getStatusBadge(paymentStatus)}

              {orderDetails && (
                <div className="mt-4">
                  <h5>Payment Details</h5>
                  <Row>
                    <Col md={6}>
                      <p><strong>Order ID:</strong> {String(orderDetails.order_id || 'N/A')}</p>
                      <p><strong>Payment ID:</strong> {String(orderDetails.cf_payment_id || 'N/A')}</p>
                      <p><strong>Amount:</strong> ₹{String(orderDetails.order_amount || '0')}</p>
                      <p><strong>Currency:</strong> {String(orderDetails.order_currency || 'INR')}</p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Payment Method:</strong> {String(orderDetails.payment_method || 'N/A')}</p>
                      <p><strong>Status:</strong> {String(orderDetails.payment_status || 'N/A')}</p>
                      <p><strong>Transaction Time:</strong> {orderDetails.payment_time ? formatDate(orderDetails.payment_time) : 'N/A'}</p>
                      <p><strong>Bank Reference:</strong> {String(orderDetails.bank_reference || 'N/A')}</p>
                    </Col>
                  </Row>
                </div>
              )}

              <div className="mt-4">
                {paymentStatus === 'SUCCESS' && (
                  <Alert variant="success">
                    <h6>🎫 NFT Ticket Generation</h6>
                    <p>Your payment was successful! Your NFT tournament ticket is being generated and will be available shortly.</p>
                    <Button 
                      variant="primary" 
                      onClick={() => navigate(`/nft-ticket?order_id=${orderId}`)}
                      className="me-2"
                    >
                      View NFT Ticket
                    </Button>
                    <Button 
                      variant="outline-primary" 
                      onClick={() => navigate('/tournaments')}
                    >
                      Browse More Tournaments
                    </Button>
                  </Alert>
                )}

                {paymentStatus === 'FAILED' && (
                  <Alert variant="danger">
                    <h6>❌ Payment Failed</h6>
                    <p>Your payment could not be processed. Please try again or contact support if the issue persists.</p>
                    <Button 
                      variant="danger" 
                      onClick={() => navigate('/tournaments')}
                      className="me-2"
                    >
                      Try Again
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => navigate('/dashboard')}
                    >
                      Go to Dashboard
                    </Button>
                  </Alert>
                )}

                {paymentStatus === 'PENDING' && (
                  <Alert variant="warning">
                    <h6>⏳ Payment Pending</h6>
                    <p>Your payment is being processed. You will receive a confirmation once it's completed.</p>
                    <Button 
                      variant="warning" 
                      onClick={() => window.location.reload()}
                      className="me-2"
                    >
                      Refresh Status
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => navigate('/dashboard')}
                    >
                      Go to Dashboard
                    </Button>
                  </Alert>
                )}

                {!paymentStatus && (
                  <Alert variant="info">
                    <h6>❓ Payment Status Unknown</h6>
                    <p>We couldn't verify your payment status. Please contact support with your order ID: {orderId}</p>
                    <Button 
                      variant="primary" 
                      onClick={() => navigate('/dashboard')}
                      className="me-2"
                    >
                      Go to Dashboard
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => navigate('/tournaments')}
                    >
                      Browse Tournaments
                    </Button>
                  </Alert>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default PaymentSuccess;
