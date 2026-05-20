import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get('/api/bookings/my-bookings');
      setBookings(response.data);
    } catch (error) {
      setError('Failed to fetch bookings');
      toast.error('Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'warning', text: 'Pending' },
      paid: { variant: 'success', text: 'Paid' },
      refunded: { variant: 'info', text: 'Refunded' },
      cancelled: { variant: 'danger', text: 'Cancelled' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const getTournamentStatusBadge = (status) => {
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

  const handleViewTicket = (bookingId) => {
    navigate(`/booking/${bookingId}`);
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

  return (
    <Container>
      <Row>
        <Col>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h1>My Tournament Bookings</h1>
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Browse Tournaments
            </Button>
          </div>
          
          {error && <Alert variant="danger">{error}</Alert>}
          
          {bookings.length === 0 ? (
            <Alert variant="info">
              You haven't booked any tournaments yet. 
              <Button variant="link" onClick={() => navigate('/dashboard')}>
                Browse available tournaments
              </Button>
            </Alert>
          ) : (
            <Row>
              {bookings.map((booking) => (
                <Col key={booking._id} md={6} lg={4} className="mb-4">
                  <Card className="h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="d-flex justify-content-between align-items-start">
                        <span>{booking.tournamentId.name}</span>
                        <div>
                          {getStatusBadge(booking.status)}
                          {getTournamentStatusBadge(booking.tournamentId.status)}
                        </div>
                      </Card.Title>
                      
                      <div className="mb-3">
                        <strong>Date:</strong> {formatDate(booking.tournamentId.date)}
                      </div>
                      
                      <div className="mb-3">
                        <strong>Entry Fee:</strong> ₹{booking.amount}
                      </div>
                      
                      <div className="mb-3">
                        <strong>Ticket ID:</strong> 
                        <br />
                        <code className="small">{booking.nftTicketId}</code>
                      </div>
                      
                      {booking.nftTokenId && (
                        <div className="mb-3">
                          <strong>NFT Token ID:</strong> #{booking.nftTokenId}
                        </div>
                      )}
                      
                      <div className="mb-3">
                        <strong>Booking Date:</strong> {formatDate(booking.createdAt)}
                      </div>
                      
                      {booking.status === 'refunded' && (
                        <Alert variant="info" className="small">
                          <strong>Refunded:</strong> ₹{booking.refundAmount || booking.amount}
                          {booking.refundId && (
                            <div>Refund ID: {booking.refundId}</div>
                          )}
                        </Alert>
                      )}
                      
                      <div className="mt-auto">
                        <Button 
                          variant="primary" 
                          className="w-100"
                          onClick={() => handleViewTicket(booking._id)}
                        >
                          View Ticket Details
                        </Button>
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

export default MyBookings;
