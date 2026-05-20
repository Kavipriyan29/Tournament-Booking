import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

const TeamBookingConfirmation = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTeamDetails();
  }, [teamId]);

  const fetchTeamDetails = async () => {
    try {
      const response = await axios.get(`/api/teams/${teamId}`);
      setTeam(response.data.team);
    } catch (error) {
      setError('Failed to fetch team details');
      toast.error('Failed to fetch team details');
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

  const generateQRCode = () => {
    // Enhanced QR code generation with NFT data
    const qrData = {
      type: 'team_ticket',
      teamId: team._id,
      teamCode: team.teamCode,
      tournamentId: team.tournamentId._id,
      paymentId: team.paymentId,
      nftTokenId: team.nftTokenId || null,
      nftContractAddress: team.nftContractAddress || null,
      timestamp: new Date().toISOString()
    };
    
    // Use QR Server API for better QR code generation
    const qrDataString = JSON.stringify(qrData);
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrDataString)}`;
  };

  const getNFTInfo = () => {
    if (team.nftTokenId && team.nftContractAddress) {
      return {
        tokenId: team.nftTokenId,
        contractAddress: team.nftContractAddress,
        polygonScanUrl: `https://mumbai.polygonscan.com/token/${team.nftContractAddress}?a=${team.nftTokenId}`,
        openseaUrl: `https://testnets.opensea.io/assets/mumbai/${team.nftContractAddress}/${team.nftTokenId}`
      };
    }
    return null;
  };

  if (loading) {
    return (
      <Container>
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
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
        <Col md={10}>
          <Card>
            <Card.Header className="text-center">
              <h3>🎉 Team Registration Confirmed!</h3>
              <p className="mb-0 text-success">Your team has been successfully registered for the tournament</p>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={6}>
                  <h5>Team Details</h5>
                  <p><strong>Team Name:</strong> {team.name}</p>
                  <p><strong>Team Code:</strong> {team.teamCode}</p>
                  <p><strong>Captain:</strong> {team.captain.name}</p>
                  <p><strong>Members:</strong> {team.members.length}/{team.tournamentId.teamSize}</p>
                  <p><strong>Payment Status:</strong> 
                    <Badge bg="success" className="ms-2">Paid</Badge>
                  </p>
                  <p><strong>Payment ID:</strong> {team.paymentId}</p>
                  <p><strong>Amount Paid:</strong> ₹{team.amount}</p>
                </Col>
                <Col md={6}>
                  <h5>Tournament Details</h5>
                  <p><strong>Tournament:</strong> {team.tournamentId.name}</p>
                  <p><strong>Date:</strong> {formatDate(team.tournamentId.date)}</p>
                  <p><strong>Entry Fee:</strong> ₹{team.tournamentId.entryFee}</p>
                  <p><strong>Prize Pool:</strong> ₹{team.tournamentId.prizePool}</p>
                  <p><strong>Team Size:</strong> {team.tournamentId.teamSize} members</p>
                </Col>
              </Row>

              <hr />

              <Row>
                <Col md={6}>
                  <h5>Team Members</h5>
                  {team.members.map((member, index) => (
                    <div key={member._id} className="d-flex align-items-center mb-2">
                      <span className="me-2">
                        {member._id === team.captain._id ? '👑' : '👤'}
                      </span>
                      <span>
                        {member.name} {member._id === team.captain._id && '(Captain)'}
                      </span>
                    </div>
                  ))}
                </Col>
                <Col md={6}>
                  <h5>Team Ticket</h5>
                  <div className="text-center">
                    <img 
                      src={generateQRCode()} 
                      alt="Team QR Code" 
                      className="img-fluid mb-3"
                      style={{ maxWidth: '200px' }}
                    />
                    <p className="text-muted">
                      Show this QR code at the tournament venue
                    </p>
                    
                    {getNFTInfo() && (
                      <div className="mt-3 p-3 border rounded bg-light">
                        <h6>🎫 NFT Ticket Information</h6>
                        <p className="mb-2">
                          <strong>Token ID:</strong> {getNFTInfo().tokenId}
                        </p>
                        <p className="mb-2">
                          <strong>Contract:</strong> 
                          <small className="text-muted d-block">
                            {getNFTInfo().contractAddress}
                          </small>
                        </p>
                        <div className="d-flex gap-2 justify-content-center">
                          <a 
                            href={getNFTInfo().polygonScanUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline-primary btn-sm"
                          >
                            View on PolygonScan
                          </a>
                          <a 
                            href={getNFTInfo().openseaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline-secondary btn-sm"
                          >
                            View on OpenSea
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </Col>
              </Row>

              <hr />

              <div className="text-center">
                <h5>What's Next?</h5>
                <div className="row">
                  <div className="col-md-4">
                    <div className="text-center p-3">
                      <div className="mb-2">📅</div>
                      <h6>Tournament Date</h6>
                      <p className="text-muted">Be ready on {formatDate(team.tournamentId.date)}</p>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center p-3">
                      <div className="mb-2">🎯</div>
                      <h6>Bracket Generation</h6>
                      <p className="text-muted">Admin will generate brackets before the tournament</p>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="text-center p-3">
                      <div className="mb-2">🏆</div>
                      <h6>Prize Distribution</h6>
                      <p className="text-muted">Winners will receive prizes after the tournament</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2 mt-4">
                <Button
                  variant="primary"
                  onClick={() => navigate('/dashboard')}
                >
                  Back to Dashboard
                </Button>
                
                <Button
                  variant="outline-secondary"
                  onClick={() => window.print()}
                >
                  Print Confirmation
                </Button>
              </div>

              <Alert variant="info" className="mt-3">
                <strong>Important:</strong> Keep this confirmation safe. You'll need it for tournament entry.
                Make sure all team members are aware of the tournament date and time.
                {getNFTInfo() && (
                  <div className="mt-2">
                    <strong>🎫 NFT Ticket:</strong> Your team ticket is now a blockchain NFT! 
                    This provides proof of ownership and can be traded or sold. 
                    The QR code contains all necessary information for tournament entry.
                  </div>
                )}
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default TeamBookingConfirmation;
