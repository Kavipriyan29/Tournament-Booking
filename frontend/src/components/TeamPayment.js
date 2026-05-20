import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const TeamPayment = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTeamDetails();
  }, [teamId]);

  const fetchTeamDetails = async () => {
    try {
      const response = await axios.get(`/api/teams/${teamId}`);
      const teamData = response.data.team;
      
      // Check if user is the team captain
      if (teamData.captain._id !== user.id) {
        setError('Access denied. Only team captain can make payments.');
        toast.error('Only team captain can make payments');
        return;
      }
      
      setTeam(teamData);
    } catch (error) {
      setError('Failed to fetch team details');
      toast.error('Failed to fetch team details');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = () => {
    if (!team) return;
    
    // Navigate to Cashfree payment page for team
    navigate(`/cashfree-payment/${team.tournamentId._id}?teamId=${team._id}`);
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
        <div className="text-center py-5">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    );
  }

  if (error || !team) {
    return (
      <Container>
        <Alert variant="danger">
          {error || 'Team not found'}
        </Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card>
            <Card.Header>
              <h4>💳 Team Payment</h4>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h5>Team Information</h5>
                  <p><strong>Team Name:</strong> {team.name}</p>
                  <p><strong>Team Code:</strong> {team.teamCode}</p>
                  <p><strong>Captain:</strong> {team.captain.name}</p>
                  <p><strong>Members:</strong> {team.members.length}/{team.tournamentId.teamSize}</p>
                </Col>
                <Col md={6}>
                  <h5>Tournament Information</h5>
                  <p><strong>Tournament:</strong> {team.tournamentId.name}</p>
                  <p><strong>Date:</strong> {formatDate(team.tournamentId.date)}</p>
                  <p><strong>Entry Fee:</strong> ₹{team.tournamentId.entryFee}</p>
                  <p><strong>Prize Pool:</strong> ₹{team.tournamentId.prizePool}</p>
                </Col>
              </Row>

              <hr />

              <div className="text-center">
                <h5>Payment Summary</h5>
                <p><strong>Amount to Pay:</strong> ₹{team.tournamentId.entryFee}</p>
                <p className="text-muted">This is a one-time payment for the entire team</p>
              </div>

              <div className="d-grid gap-2 mt-4">
                <Button
                  variant="success"
                  size="lg"
                  onClick={handlePayment}
                >
                  💳 Pay ₹{team.tournamentId.entryFee} with Cashfree
                </Button>
                
                <Button
                  variant="outline-secondary"
                  onClick={() => navigate('/dashboard')}
                >
                  Cancel
                </Button>
              </div>

              <Alert variant="info" className="mt-3">
                <strong>🔒 Secure Payment:</strong> Your payment is processed securely by Cashfree. 
                We support 120+ payment methods including UPI, Cards, Net Banking, and Wallets.
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default TeamPayment;
