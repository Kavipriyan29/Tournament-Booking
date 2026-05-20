import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const UserDashboard = () => {
  const [tournaments, setTournaments] = useState([]);
  const [userBookings, setUserBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchTournaments();
    if (user) {
      fetchUserBookings();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchTournaments = async () => {
    try {
      const response = await axios.get('/api/tournaments');
      setTournaments(response.data);
    } catch (error) {
      console.error('Fetch tournaments error:', error);
      setError('Failed to fetch tournaments');
      toast.error('Failed to fetch tournaments');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    try {
      if (!user) return;
      
      const response = await axios.get('/api/bookings/my-bookings');
      console.log('User bookings:', response.data);
      setUserBookings(response.data);
    } catch (error) {
      console.error('Fetch user bookings error:', error);
      // Don't show error for bookings as it's not critical
    }
  };

  const getStatusBadge = (status, approvalStatus) => {
    if (approvalStatus === 'pending') {
      return <Badge bg="warning">Pending Approval</Badge>;
    }
    if (approvalStatus === 'rejected') {
      return <Badge bg="danger">Rejected</Badge>;
    }
    
    const statusConfig = {
      upcoming: { variant: 'primary', text: 'Upcoming' },
      ongoing: { variant: 'success', text: 'Ongoing' },
      completed: { variant: 'secondary', text: 'Completed' },
      cancelled: { variant: 'danger', text: 'Cancelled' }
    };
    
    const config = statusConfig[status] || statusConfig.upcoming;
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const hasUserPaidForTournament = (tournamentId) => {
    const hasPaid = userBookings.some(booking => 
      booking.tournamentId._id === tournamentId && 
      booking.status === 'paid'
    );
    console.log(`Checking payment for tournament ${tournamentId}:`, hasPaid);
    console.log('User bookings:', userBookings);
    return hasPaid;
  };

  const getUserBookingForTournament = (tournamentId) => {
    return userBookings.find(booking => 
      booking.tournamentId._id === tournamentId && 
      booking.status === 'paid'
    );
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

  const handleJoinTournament = (tournamentId) => {
    navigate(`/tournament/${tournamentId}`);
  };

  if (loading) {
    return (
      <Container>
        <div className="loading-spinner">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col>
          <h1 className="mb-4">Available Tournaments</h1>
          
          {!user && (
            <Alert variant="warning" dismissible>
              Please log in to view tournaments
            </Alert>
          )}
          
          {error && <Alert variant="danger">{error}</Alert>}
          
          {tournaments.length === 0 ? (
            <Alert variant="info">
              No tournaments available at the moment. Check back later!
            </Alert>
          ) : (
            <Row>
              {tournaments.map((tournament) => (
                <Col key={tournament._id} md={6} lg={4} className="mb-4">
                  <Card className="tournament-card h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="d-flex justify-content-between align-items-start">
                        <span className="d-flex align-items-center">
                          <span className="me-2" style={{ fontSize: '1.5rem' }}>🏆</span>
                          {tournament.name}
                        </span>
                        {getStatusBadge(tournament.status, tournament.approvalStatus)}
                      </Card.Title>
                      
                      <Card.Text className="text-muted mb-3">
                        {tournament.description || 'Join this exciting tournament!'}
                      </Card.Text>
                      
                      <div className="mb-3 d-flex align-items-center">
                        <span className="me-2">📅</span>
                        <strong>Date:</strong> {formatDate(tournament.date)}
                      </div>
                      
                      <div className="mb-3 d-flex align-items-center">
                        <span className="me-2">💰</span>
                        <strong>Entry Fee:</strong> ₹{tournament.entryFee}
                      </div>
                      
                      <div className="mb-3 d-flex align-items-center">
                        <span className="me-2">👥</span>
                        <strong>
                          {tournament.isTeamTournament ? 'Teams' : 'Participants'}:
                        </strong> {
                          tournament.isTeamTournament 
                            ? `${tournament.currentTeams}/${tournament.maxTeams === 0 ? 'Unlimited' : tournament.maxTeams}`
                            : `${tournament.currentParticipants}/${tournament.maxParticipants}`
                        }
                      </div>
                      
                      <div className="mb-3 d-flex align-items-center">
                        <span className="me-2">🎁</span>
                        <strong>Prize Pool:</strong> ₹{tournament.prizePool}
                      </div>
                      
                      <div className="mt-auto">
                        {!user ? (
                          <Button 
                            variant="primary" 
                            className="w-100"
                            onClick={() => navigate('/login')}
                          >
                            🔐 Login to Join
                          </Button>
                        ) : tournament.approvalStatus === 'pending' ? (
                          <Button variant="warning" className="w-100" disabled>
                            ⏳ Pending Approval
                          </Button>
                        ) : tournament.approvalStatus === 'rejected' ? (
                          <Button variant="danger" className="w-100" disabled>
                            ❌ Rejected
                          </Button>
                        ) : hasUserPaidForTournament(tournament._id) ? (
                          <div className="d-grid gap-2">
                            <Button 
                              variant="success" 
                              className="w-100"
                              onClick={() => {
                                const booking = getUserBookingForTournament(tournament._id);
                                navigate(`/nft-ticket?order_id=${booking.paymentId}`);
                              }}
                            >
                              🎫 View Ticket
                            </Button>
                            <Button 
                              variant="outline-success" 
                              className="w-100"
                              onClick={() => navigate('/my-bookings')}
                            >
                              📋 My Bookings
                            </Button>
                          </div>
                        ) : tournament.status === 'upcoming' && 
                         (tournament.isTeamTournament 
                           ? (tournament.maxTeams === 0 || tournament.currentTeams < tournament.maxTeams)
                           : tournament.currentParticipants < tournament.maxParticipants) ? (
                          <Button 
                            variant="primary" 
                            className="w-100"
                            onClick={() => handleJoinTournament(tournament._id)}
                          >
                            🚀 {tournament.isTeamTournament ? 'Register Team' : 'Join Tournament'}
                          </Button>
                        ) : tournament.status === 'upcoming' ? (
                          <Button variant="secondary" className="w-100" disabled>
                            {tournament.isTeamTournament ? 'Tournament Full' : 'Tournament Full'}
                          </Button>
                        ) : (
                          <Button variant="outline-secondary" className="w-100" disabled>
                            {tournament.status === 'cancelled' ? 'Cancelled' : 
                             tournament.status === 'completed' ? 'Completed' : 'In Progress'}
                          </Button>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default UserDashboard;
