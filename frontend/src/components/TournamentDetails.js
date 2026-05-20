import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import TeamRegistration from './TeamRegistration';

const TournamentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userBooking, setUserBooking] = useState(null);
  const [userTeams, setUserTeams] = useState([]);

  useEffect(() => {
    fetchTournament();
  }, [id]);

  const fetchTournament = async () => {
    try {
      const [tournamentResponse, bookingsResponse, teamsResponse] = await Promise.all([
        axios.get(`/api/tournaments/${id}`),
        axios.get('/api/bookings/my-bookings'),
        axios.get('/api/teams/my-teams')
      ]);
      
      setTournament(tournamentResponse.data);
      
      // Check if user already has a booking for this tournament
      const existingBooking = bookingsResponse.data.find(
        booking => booking.tournamentId._id === id
      );
      setUserBooking(existingBooking);
      
      // Check if user has teams for this tournament
      const tournamentTeams = teamsResponse.data.teams.filter(
        team => team.tournamentId._id === id
      );
      setUserTeams(tournamentTeams);
      
    } catch (error) {
      setError('Failed to fetch tournament details');
      toast.error('Failed to fetch tournament details');
    } finally {
      setLoading(false);
    }
  };

  const handleBookTournament = () => {
    if (!tournament) return;
    
    // Navigate to Cashfree payment page
    navigate(`/cashfree-payment/${tournament._id}`);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      upcoming: { variant: 'primary', text: 'Upcoming' },
      ongoing: { variant: 'success', text: 'Ongoing' },
      completed: { variant: 'secondary', text: 'Completed' },
      cancelled: { variant: 'danger', text: 'Cancelled' }
    };
    
    const config = statusConfig[status] || statusConfig.upcoming;
    return <Badge bg={config.variant}>{config.text}</Badge>;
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
        <div className="loading-spinner">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    );
  }

  if (error || !tournament) {
    return (
      <Container>
        <Alert variant="danger">
          {error || 'Tournament not found'}
        </Alert>
        <Button variant="primary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start mb-3">
                <Card.Title className="h2">{tournament.name}</Card.Title>
                {getStatusBadge(tournament.status)}
              </div>
              
              {tournament.description && (
                <Card.Text className="mb-4">{tournament.description}</Card.Text>
              )}
              
              <Row className="mb-4">
                <Col md={6}>
                  <h5>Tournament Details</h5>
                  <p><strong>Date & Time:</strong> {formatDate(tournament.date)}</p>
                  <p><strong>Entry Fee:</strong> ₹{tournament.entryFee}</p>
                  {tournament.isTeamTournament ? (
                    <>
                      <p><strong>Team Size:</strong> {tournament.teamSize} members</p>
                      <p><strong>Max Teams:</strong> {tournament.maxTeams}</p>
                    </>
                  ) : (
                    <p><strong>Max Participants:</strong> {tournament.maxParticipants}</p>
                  )}
                </Col>
                <Col md={6}>
                  <h5>Current Status</h5>
                  {tournament.isTeamTournament ? (
                    <>
                      <p><strong>Teams:</strong> {tournament.currentTeams}/{tournament.maxTeams}</p>
                      <p><strong>Available Slots:</strong> {tournament.getAvailableSlots}</p>
                    </>
                  ) : (
                    <p><strong>Participants:</strong> {tournament.currentParticipants}/{tournament.maxParticipants}</p>
                  )}
                  <p><strong>Prize Pool:</strong> ₹{tournament.prizePool}</p>
                  <p><strong>Created By:</strong> {tournament.createdBy.name}</p>
                </Col>
              </Row>

              {tournament.participants && tournament.participants.length > 0 && (
                <div className="mb-4">
                  <h5>Participants ({tournament.participants.length})</h5>
                  <div className="row">
                    {tournament.participants.map((participant, index) => (
                      <div key={index} className="col-md-4 mb-2">
                        <Badge bg="info">{participant.name}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={4}>
          {tournament.isTeamTournament ? (
            <TeamRegistration 
              tournament={tournament}
              onTeamCreated={() => fetchTournament()}
              onTeamJoined={() => fetchTournament()}
            />
          ) : (
            <Card>
              <Card.Body>
                <h5>Join Tournament</h5>
                
                {userBooking ? (
                  <div>
                    <Alert variant="success" className="mb-3">
                      <strong>✅ You're already registered!</strong><br/>
                      <small>Ticket ID: {userBooking.nftTicketId}</small>
                    </Alert>
                    <Button 
                      variant="success" 
                      size="lg" 
                      className="w-100 mb-2"
                      onClick={() => navigate(`/booking/${userBooking._id}`)}
                    >
                      View Your Ticket
                    </Button>
                    <Button 
                      variant="outline-primary" 
                      className="w-100"
                      onClick={() => navigate('/my-bookings')}
                    >
                      View All Bookings
                    </Button>
                  </div>
                ) : tournament.status === 'upcoming' && 
                 tournament.currentParticipants < tournament.maxParticipants ? (
                  <div>
                    <p>Entry Fee: <strong>₹{tournament.entryFee}</strong></p>
                    <p className="text-muted">
                      After payment, you'll receive an NFT ticket for this tournament.
                    </p>
                    
                    <Button 
                      variant="primary" 
                      size="lg" 
                      className="w-100"
                      onClick={handleBookTournament}
                    >
                      💳 Pay with Cashfree
                    </Button>
                    
                    <div className="mt-3">
                      <small className="text-muted">
                        🔒 Secure payment with Cashfree (120+ payment methods)
                      </small>
                    </div>
                  </div>
                ) : tournament.status === 'upcoming' ? (
                  <Alert variant="warning">
                    Tournament is full. No more participants can join.
                  </Alert>
                ) : (
                  <Alert variant="info">
                    This tournament is {tournament.status}. Registration is closed.
                  </Alert>
                )}
                
                <div className="mt-3">
                  <Button 
                    variant="outline-secondary" 
                    className="w-100"
                    onClick={() => navigate('/dashboard')}
                  >
                    Back to Dashboard
                  </Button>
                </div>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default TournamentDetails;
