import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const CashfreePayment = () => {
  const { tournamentId } = useParams();
  const [searchParams] = useSearchParams();
  const teamId = searchParams.get('teamId');
  const [loading, setLoading] = useState(false);
  const [paymentSessionId, setPaymentSessionId] = useState('');
  const [cashfreeConfig, setCashfreeConfig] = useState(null);
  const [tournament, setTournament] = useState(null);
  const [team, setTeam] = useState(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    loadCashfreeSDK();
    fetchCashfreeConfig();
    fetchTournament();
    if (teamId) {
      fetchTeam();
    }
  }, [tournamentId, teamId]);

  const loadCashfreeSDK = () => {
    return new Promise((resolve, reject) => {
      if (window.Cashfree) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load Cashfree SDK'));
      document.head.appendChild(script);
    });
  };

  const fetchCashfreeConfig = async () => {
    try {
      const response = await axios.get('/api/cashfree-payments/config');
      setCashfreeConfig(response.data);
    } catch (error) {
      console.error('Failed to fetch Cashfree config:', error);
      toast.error('Failed to load payment configuration');
    }
  };

  const fetchTournament = async () => {
    try {
      const response = await axios.get(`/api/tournaments/${tournamentId}`);
      setTournament(response.data);
    } catch (error) {
      console.error('Failed to fetch tournament:', error);
      toast.error('Failed to load tournament details');
    }
  };

  const fetchTeam = async () => {
    try {
      const response = await axios.get(`/api/teams/${teamId}`);
      setTeam(response.data.team);
    } catch (error) {
      console.error('Failed to fetch team:', error);
      toast.error('Failed to load team details');
    }
  };

  const createOrder = async () => {
    try {
      setLoading(true);
      
      const orderData = {
        amount: tournament.entryFee,
        currency: 'INR',
        tournamentId: tournament._id,
        teamId: teamId || null,
        customerDetails: {
          name: user.name,
          email: user.email,
          phone: '9876543210'
        }
      };

      const response = await axios.post('/api/cashfree-payments/create-order', orderData);
      setPaymentSessionId(response.data.order.payment_session_id);
      
      return response.data.order;
    } catch (error) {
      console.error('Create order error:', error);
      toast.error('Failed to create payment order');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    try {
      const order = await createOrder();
      
      console.log('🚀 Starting real Cashfree payment flow...');
      
      // Real Cashfree payment flow
      if (!window.Cashfree) {
        await loadCashfreeSDK();
      }

      // Initialize Cashfree
      const cashfree = window.Cashfree({
        mode: "sandbox"
      });

      // Open Cashfree checkout
      cashfree.checkout({
        paymentSessionId: order.payment_session_id,
        returnUrl: `${window.location.origin}/payment-success?order_id=${order.order_id}`
      });

    } catch (error) {
      console.error('Payment error:', error);
      toast.error('Payment failed. Please try again.');
    }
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

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="shadow">
            <Card.Header className="bg-primary text-white">
              <h4 className="mb-0">💳 Cashfree Payment</h4>
            </Card.Header>
            <Card.Body>
              <Alert variant="info" className="mb-4">
                <strong>🔒 Secure Payment:</strong> Your payment is processed securely by Cashfree. 
                We support 120+ payment methods including UPI, Cards, Net Banking, and Wallets.
              </Alert>

              <Row className="mb-4">
                <Col md={6}>
              <h6>Tournament Details</h6>
              <p><strong>Name:</strong> {tournament?.name}</p>
              <p><strong>Date:</strong> {tournament ? formatDate(tournament.date) : 'Loading...'}</p>
              <p><strong>Entry Fee:</strong> ₹{tournament?.entryFee}</p>
              <p><strong>Prize Pool:</strong> ₹{tournament?.prizePool}</p>
                </Col>
                <Col md={6}>
                  <h6>Payment Details</h6>
                  <p><strong>Amount:</strong> ₹{tournament?.entryFee}</p>
                  <p><strong>Payment Method:</strong> Cashfree</p>
                  <p><strong>Security:</strong> PCI DSS Compliant</p>
                  <p><strong>Processing:</strong> Real-time</p>
                </Col>
              </Row>

              {team && (
                <Alert variant="success" className="mb-4">
                  <h6>👥 Team Payment</h6>
                  <p><strong>Team:</strong> {team.name}</p>
                  <p><strong>Captain:</strong> {team.captain.name}</p>
                  <p><strong>Members:</strong> {team.members.length}/{tournament.teamSize}</p>
                  <p><strong>Team Code:</strong> <code>{team.teamCode}</code></p>
                </Alert>
              )}

              <div className="d-grid gap-2">
                <Button
                  variant="success"
                  size="lg"
                  onClick={handlePayment}
                  disabled={loading || !cashfreeConfig}
                  className="mb-3"
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      💳 Pay ₹{tournament?.entryFee} with Cashfree
                    </>
                  )}
                </Button>

                <Button
                  variant="outline-secondary"
                  onClick={() => navigate(-1)}
                  disabled={loading}
                >
                  ← Back to Tournament
                </Button>
              </div>

              <Alert variant="light" className="mt-4">
                <h6>🛡️ Payment Security</h6>
                <ul className="mb-0">
                  <li>Your payment data is encrypted and secure</li>
                  <li>We never store your card details</li>
                  <li>All transactions are PCI DSS compliant</li>
                  <li>Instant payment confirmation</li>
                </ul>
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CashfreePayment;
