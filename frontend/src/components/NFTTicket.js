import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import QRCode from 'qrcode';

const NFTTicket = () => {
  const [loading, setLoading] = useState(true);
  const [ticketData, setTicketData] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const orderId = searchParams.get('order_id');

  useEffect(() => {
    if (orderId) {
      fetchTicketData();
    } else {
      setLoading(false);
    }
  }, [orderId]);

  const fetchTicketData = async () => {
    try {
      setLoading(true);
      
      // For now, we'll create mock NFT ticket data
      // In a real implementation, this would fetch from your blockchain/NFT service
      const mockTicketData = {
        ticketId: `NFT-${Date.now()}`,
        orderId: orderId,
        tournamentName: 'EXodia - Hackathon',
        participantName: user?.name || 'User',
        participantEmail: user?.email || 'user@example.com',
        entryFee: '₹200',
        purchaseDate: new Date().toISOString(),
        nftContractAddress: '0x1234567890abcdef1234567890abcdef12345678',
        tokenId: Math.floor(Math.random() * 10000),
        blockchain: 'Polygon Mumbai',
        status: 'MINTED',
        qrData: `nft://ticket/${orderId}`
      };
      
      setTicketData(mockTicketData);
      
      // Generate QR Code
      if (mockTicketData.qrData) {
        const qrCodeDataURL = await QRCode.toDataURL(mockTicketData.qrData, {
          width: 200,
          margin: 2,
          color: {
            dark: '#000000',
            light: '#FFFFFF'
          }
        });
        setQrCodeUrl(qrCodeDataURL);
      }
      
    } catch (error) {
      console.error('Error fetching ticket data:', error);
      toast.error('Failed to load NFT ticket');
    } finally {
      setLoading(false);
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

  const getStatusBadge = (status) => {
    const statusConfig = {
      MINTED: { variant: 'success', text: '✅ Minted' },
      PENDING: { variant: 'warning', text: '⏳ Pending' },
      FAILED: { variant: 'danger', text: '❌ Failed' }
    };
    
    const config = statusConfig[status] || { variant: 'info', text: '❓ Unknown' };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  if (loading) {
    return (
      <Container>
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center">
              <Card.Body>
                <Spinner animation="border" className="mb-3" />
                <h5>Loading NFT Ticket...</h5>
                <p className="text-muted">Please wait while we fetch your tournament ticket.</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  if (!ticketData) {
    return (
      <Container>
        <Row className="justify-content-center">
          <Col md={6}>
            <Card>
              <Card.Body className="text-center">
                <Alert variant="danger">
                  <h5>❌ NFT Ticket Not Found</h5>
                  <p>We couldn't find your NFT ticket. Please contact support.</p>
                  <Button variant="primary" onClick={() => navigate('/dashboard')}>
                    Go to Dashboard
                  </Button>
                </Alert>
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
        <Col md={10}>
          <Card className="shadow-lg border-0">
            <Card.Header className="bg-gradient text-white text-center py-4">
              <h3 className="mb-0">🎫 NFT Tournament Ticket</h3>
              <p className="mb-0">Your Digital Tournament Pass</p>
            </Card.Header>
            <Card.Body className="p-4">
              <Row>
                <Col md={8}>
                  <div className="mb-4">
                    <h5>🎮 Tournament Details</h5>
                    <Row>
                      <Col md={6}>
                        <p><strong>Tournament:</strong> {ticketData.tournamentName}</p>
                        <p><strong>Participant:</strong> {ticketData.participantName}</p>
                        <p><strong>Email:</strong> {ticketData.participantEmail}</p>
                        <p><strong>Entry Fee:</strong> {ticketData.entryFee}</p>
                      </Col>
                      <Col md={6}>
                        <p><strong>Purchase Date:</strong> {formatDate(ticketData.purchaseDate)}</p>
                        <p><strong>Status:</strong> {getStatusBadge(ticketData.status)}</p>
                        <p><strong>Blockchain:</strong> {ticketData.blockchain}</p>
                        <p><strong>Token ID:</strong> #{ticketData.tokenId}</p>
                      </Col>
                    </Row>
                  </div>

                  <div className="mb-4">
                    <h5>🔗 Blockchain Information</h5>
                    <Row>
                      <Col md={6}>
                        <p><strong>Contract Address:</strong></p>
                        <code className="small">{ticketData.nftContractAddress}</code>
                      </Col>
                      <Col md={6}>
                        <p><strong>Order ID:</strong></p>
                        <code className="small">{ticketData.orderId}</code>
                      </Col>
                    </Row>
                  </div>

                  <Alert variant="info">
                    <h6>📱 How to Use Your NFT Ticket</h6>
                    <ul className="mb-0">
                      <li>Present this QR code at the tournament venue</li>
                      <li>Keep your NFT ticket safe in your digital wallet</li>
                      <li>This ticket is unique and cannot be duplicated</li>
                      <li>Your ticket is stored on the {ticketData.blockchain} blockchain</li>
                    </ul>
                  </Alert>
                </Col>

                <Col md={4} className="text-center">
                  <div className="mb-4">
                    <h5>📱 QR Code</h5>
                    {qrCodeUrl ? (
                      <div className="border p-3 rounded">
                        <img 
                          src={qrCodeUrl} 
                          alt="NFT Ticket QR Code" 
                          className="img-fluid"
                          style={{ maxWidth: '200px' }}
                        />
                      </div>
                    ) : (
                      <div className="border p-3 rounded bg-light">
                        <Spinner animation="border" size="sm" />
                        <p className="mt-2 mb-0">Generating QR Code...</p>
                      </div>
                    )}
                    <p className="small text-muted mt-2">
                      Scan this QR code at the tournament venue
                    </p>
                  </div>

                  <div className="d-grid gap-2">
                    <Button 
                      variant="primary" 
                      onClick={() => window.print()}
                      className="mb-2"
                    >
                      🖨️ Print Ticket
                    </Button>
                    <Button 
                      variant="outline-primary" 
                      onClick={() => navigate('/dashboard')}
                    >
                      📋 Back to Dashboard
                    </Button>
                    <Button 
                      variant="outline-secondary" 
                      onClick={() => navigate('/tournaments')}
                    >
                      🏆 Browse Tournaments
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default NFTTicket;
