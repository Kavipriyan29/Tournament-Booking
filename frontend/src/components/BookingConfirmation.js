import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Spinner } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const BookingConfirmation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    try {
      const response = await axios.get(`/api/bookings/${id}`);
      setBooking(response.data);
    } catch (error) {
      setError('Failed to fetch booking details');
      toast.error('Failed to fetch booking details');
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

  if (error || !booking) {
    return (
      <Container>
        <Alert variant="danger">
          {error || 'Booking not found'}
        </Alert>
        <Button variant="primary" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="justify-content-center">
        <Col md={8}>
          <Card className="text-center">
            <Card.Body>
              <div className="mb-4">
                <h1 className="text-success text-center">Booking Confirmed!</h1>
                <p className="lead">Your tournament ticket has been generated successfully.</p>
              </div>

              {/* NFT Ticket Display */}
              <div className="nft-ticket mb-4">
                <h3>🎫 NFT Tournament Ticket</h3>
                <div className="mb-3">
                  <h4>{booking.tournamentId.name}</h4>
                  <p className="mb-2">
                    <strong>Ticket ID:</strong> {booking.nftTicketId}
                  </p>
                  <p className="mb-2">
                    <strong>Token ID:</strong> {booking.nftTokenId || 'Pending Mint'}
                  </p>
                  <p className="mb-2">
                    <strong>Contract:</strong> {booking.nftContractAddress || 'Pending Deployment'}
                  </p>
                </div>
                
                {/* QR Code */}
                {booking.qrCode && (
                  <div className="qr-code">
                    <img 
                      src={booking.qrCode} 
                      alt="Ticket QR Code" 
                      className="img-fluid"
                      style={{ maxWidth: '200px' }}
                    />
                    <p className="mt-2 mb-0">
                      <small>Scan this QR code at the tournament</small>
                    </p>
                  </div>
                )}
              </div>

              {/* Booking Details */}
              <Card className="mb-4">
                <Card.Body>
                  <h5>Booking Details</h5>
                  <Row>
                    <Col md={6}>
                      <p><strong>Tournament:</strong> {booking.tournamentId.name}</p>
                      <p><strong>Date:</strong> {formatDate(booking.tournamentId.date)}</p>
                      <p><strong>Entry Fee:</strong> ₹{booking.amount}</p>
                    </Col>
                    <Col md={6}>
                      <p><strong>Payment ID:</strong> {booking.paymentId}</p>
                      <p><strong>Status:</strong> {getStatusBadge(booking.status)}</p>
                      <p><strong>Booking Date:</strong> {formatDate(booking.createdAt)}</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>

              {/* Blockchain Info */}
              <Card className="mb-4">
                <Card.Body>
                  <h5>🔗 Blockchain Information</h5>
                  <p className="text-muted">
                    Your ticket is stored on the blockchain as an NFT. This ensures:
                  </p>
                  <ul className="list-unstyled">
                    <li>✅ Authenticity and ownership verification</li>
                    <li>✅ Immutable tournament participation record</li>
                    <li>✅ Potential for future rewards and utilities</li>
                    <li>✅ Transferable digital asset</li>
                  </ul>
                  
                  {booking.nftTokenId && (
                    <div className="mt-3">
                      <p><strong>NFT Token ID:</strong> #{booking.nftTokenId}</p>
                      <p><strong>Contract Address:</strong> 
                        <code className="ms-2">{booking.nftContractAddress}</code>
                      </p>
                    </div>
                  )}
                </Card.Body>
              </Card>

              {/* Important Notes */}
              <Alert variant="info" className="text-start">
                <h6>📋 Important Notes:</h6>
                <ul className="mb-0">
                  <li>Keep this ticket safe - you'll need it to participate in the tournament</li>
                  <li>Show the QR code or ticket ID at the tournament venue</li>
                  <li>Your NFT ticket is stored on the blockchain and cannot be duplicated</li>
                  <li>If the tournament is cancelled, you'll receive a full refund</li>
                </ul>
              </Alert>

              {/* Action Buttons */}
              <div className="mt-4">
                <Button 
                  variant="primary" 
                  className="me-3"
                  onClick={() => navigate('/my-bookings')}
                >
                  View All Bookings
                </Button>
                <Button 
                  variant="outline-primary"
                  onClick={() => navigate('/dashboard')}
                >
                  Back to Dashboard
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default BookingConfirmation;
