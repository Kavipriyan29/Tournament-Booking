import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, Modal } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';

const TeamRegistration = ({ tournament, onTeamCreated, onTeamJoined }) => {
  const [action, setAction] = useState('create'); // 'create' or 'join'
  const [teamName, setTeamName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [userTeams, setUserTeams] = useState([]);
  const [showTeamDetails, setShowTeamDetails] = useState(false);
  const [selectedTeam, setSelectedTeam] = useState(null);

  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    fetchUserTeams();
  }, [tournament._id]);

  const fetchUserTeams = async () => {
    try {
      const response = await axios.get('/api/teams/my-teams');
      const userTournamentTeams = response.data.teams.filter(
        team => team.tournamentId._id === tournament._id
      );
      setUserTeams(userTournamentTeams);
    } catch (error) {
      console.error('Failed to fetch user teams:', error);
    }
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) {
      toast.error('Please enter a team name');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/teams', {
        name: teamName,
        tournamentId: tournament._id
      });

      toast.success('Team created successfully! Share the team code with your teammates.');
      setTeamCode(response.data.teamCode);
      setUserTeams([...userTeams, response.data.team]);
      
      if (onTeamCreated) {
        onTeamCreated(response.data.team);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create team');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    if (!teamCode.trim()) {
      toast.error('Please enter a team code');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`/api/teams/join/${teamCode}`);
      
      toast.success('Successfully joined team!');
      setUserTeams([...userTeams, response.data.team]);
      
      if (onTeamJoined) {
        onTeamJoined(response.data.team);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join team');
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTeam = async (teamId) => {
    if (window.confirm('Are you sure you want to leave this team?')) {
      try {
        await axios.post(`/api/teams/${teamId}/leave`);
        toast.success('Successfully left team');
        fetchUserTeams();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to leave team');
      }
    }
  };

  const handleDeleteTeam = async (teamId) => {
    if (window.confirm('Are you sure you want to delete this team? This action cannot be undone.')) {
      try {
        await axios.delete(`/api/teams/${teamId}`);
        toast.success('Team deleted successfully');
        fetchUserTeams();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete team');
      }
    }
  };

  const handleViewTeamDetails = (team) => {
    setSelectedTeam(team);
    setShowTeamDetails(true);
  };

  const handlePayForTeam = (team) => {
    navigate(`/team-payment/${team._id}`);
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

  const getPaymentStatusBadge = (status) => {
    const statusConfig = {
      pending: { variant: 'warning', text: 'Pending' },
      paid: { variant: 'success', text: 'Paid' },
      refunded: { variant: 'secondary', text: 'Refunded' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  return (
    <Container>
      <Row>
        <Col>
          <Card className="mb-4">
            <Card.Header>
              <h4>🏆 Team Registration</h4>
              <p className="mb-0 text-muted">
                Team Size: <strong>{tournament.teamSize} members</strong> | 
                Entry Fee: <strong>₹{tournament.entryFee} per team</strong>
              </p>
            </Card.Header>
            <Card.Body>
              {userTeams.length > 0 ? (
                <div>
                  <h5>Your Teams for this Tournament</h5>
                  {userTeams.map((team) => (
                    <Card key={team._id} className="mb-3">
                      <Card.Body>
                        <Row className="align-items-center">
                          <Col md={6}>
                            <h6>{team.name}</h6>
                            <p className="mb-1">
                              <strong>Team Code:</strong> {team.teamCode}
                            </p>
                            <p className="mb-1">
                              <strong>Members:</strong> {team.members.length}/{tournament.teamSize}
                            </p>
                            <p className="mb-1">
                              <strong>Payment Status:</strong> {getPaymentStatusBadge(team.paymentStatus)}
                            </p>
                            <p className="mb-0">
                              <strong>Created:</strong> {formatDate(team.createdAt)}
                            </p>
                          </Col>
                          <Col md={6} className="text-end">
                            <div className="d-flex flex-column gap-2">
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => handleViewTeamDetails(team)}
                              >
                                View Details
                              </Button>
                              
                              {team.paymentStatus === 'pending' && team.members.length === tournament.teamSize && team.captain._id === user.id && (
                                <Button
                                  variant="success"
                                  size="sm"
                                  onClick={() => handlePayForTeam(team)}
                                >
                                  Pay Entry Fee
                                </Button>
                              )}
                              
                              {team.paymentStatus === 'pending' && team.members.length === tournament.teamSize && team.captain._id !== user.id && (
                                <Button
                                  variant="outline-secondary"
                                  size="sm"
                                  disabled
                                >
                                  Waiting for Captain to Pay
                                </Button>
                              )}
                              
                              {team.paymentStatus === 'paid' && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  onClick={() => navigate(`/team-booking/${team._id}`)}
                                >
                                  View Ticket
                                </Button>
                              )}
                              
                              {team.captain._id === user.id && (
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDeleteTeam(team._id)}
                                >
                                  Delete Team
                                </Button>
                              )}
                              
                              {team.captain._id !== user.id && (
                                <Button
                                  variant="outline-warning"
                                  size="sm"
                                  onClick={() => handleLeaveTeam(team._id)}
                                >
                                  Leave Team
                                </Button>
                              )}
                            </div>
                          </Col>
                        </Row>
                      </Card.Body>
                    </Card>
                  ))}
                </div>
              ) : (
                <div>
                  <div className="mb-3">
                    <Button
                      variant={action === 'create' ? 'primary' : 'outline-primary'}
                      className="me-2"
                      onClick={() => setAction('create')}
                    >
                      Create Team
                    </Button>
                    <Button
                      variant={action === 'join' ? 'primary' : 'outline-primary'}
                      onClick={() => setAction('join')}
                    >
                      Join Team
                    </Button>
                  </div>

                  {action === 'create' ? (
                    <div>
                      <Alert variant="info" className="mb-3">
                        <strong>📋 Team Registration Process:</strong>
                        <ol className="mb-0 mt-2">
                          <li>Create a team with a unique name</li>
                          <li>Share the team code with your teammates</li>
                          <li>Wait for all members to join</li>
                          <li>Pay the entry fee as team captain</li>
                        </ol>
                      </Alert>
                      
                      <Form onSubmit={handleCreateTeam}>
                        <Form.Group className="mb-3">
                          <Form.Label>Team Name</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter team name"
                            value={teamName}
                            onChange={(e) => setTeamName(e.target.value)}
                            required
                          />
                        </Form.Group>
                        
                        <Button
                          type="submit"
                          variant="success"
                          disabled={loading}
                          className="w-100"
                        >
                          {loading ? 'Creating...' : 'Create Team'}
                        </Button>
                      </Form>
                      
                      {teamCode && (
                        <Alert variant="success" className="mt-3">
                          <h6>🎉 Team Created Successfully!</h6>
                          <p className="mb-2"><strong>Team Code:</strong> <code>{teamCode}</code></p>
                          <p className="mb-2">Share this code with your teammates so they can join your team.</p>
                          <p className="mb-0"><strong>Next Steps:</strong></p>
                          <ol className="mb-0">
                            <li>Share the team code with your teammates</li>
                            <li>Wait for all {tournament.teamSize} members to join</li>
                            <li>Once complete, you can pay the entry fee</li>
                          </ol>
                        </Alert>
                      )}
                    </div>
                  ) : (
                    <div>
                      <Alert variant="info" className="mb-3">
                        <strong>🔗 Joining a Team:</strong>
                        <p className="mb-0">Ask your team captain for the team code and enter it below to join their team.</p>
                      </Alert>
                      
                      <Form onSubmit={handleJoinTeam}>
                        <Form.Group className="mb-3">
                          <Form.Label>Team Code</Form.Label>
                          <Form.Control
                            type="text"
                            placeholder="Enter team code"
                            value={teamCode}
                            onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
                            required
                          />
                          <Form.Text className="text-muted">
                            Ask your team captain for the team code
                          </Form.Text>
                        </Form.Group>
                        
                        <Button
                          type="submit"
                          variant="success"
                          disabled={loading}
                          className="w-100"
                        >
                          {loading ? 'Joining...' : 'Join Team'}
                        </Button>
                      </Form>
                    </div>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Team Details Modal */}
      <Modal show={showTeamDetails} onHide={() => setShowTeamDetails(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Team Details - {selectedTeam?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
                  {selectedTeam && (
                    <div>
                      <Row>
                        <Col md={6}>
                          <h6>Team Information</h6>
                          <p><strong>Name:</strong> {selectedTeam.name}</p>
                          <p><strong>Team Code:</strong> <code>{selectedTeam.teamCode}</code></p>
                          <p><strong>Captain:</strong> {selectedTeam.captain.name}</p>
                          <p><strong>Payment Status:</strong> {getPaymentStatusBadge(selectedTeam.paymentStatus)}</p>
                          <p><strong>Created:</strong> {formatDate(selectedTeam.createdAt)}</p>
                        </Col>
                        <Col md={6}>
                          <h6>Team Members ({selectedTeam.members.length}/{tournament.teamSize})</h6>
                          {selectedTeam.members.map((member, index) => (
                            <div key={member._id} className="d-flex align-items-center mb-2">
                              <span className="me-2">
                                {member._id === selectedTeam.captain._id ? '👑' : '👤'}
                              </span>
                              <span>
                                {member.name} {member._id === selectedTeam.captain._id && '(Captain)'}
                              </span>
                            </div>
                          ))}
                          
                          {selectedTeam.members.length < tournament.teamSize && (
                            <Alert variant="warning" className="mt-3">
                              <strong>⚠️ Team Incomplete!</strong><br/>
                              Need <strong>{tournament.teamSize - selectedTeam.members.length}</strong> more member(s).<br/>
                              <strong>Share this team code:</strong> <code>{selectedTeam.teamCode}</code>
                              <hr className="my-2"/>
                              <small>
                                <strong>Instructions for teammates:</strong><br/>
                                1. Go to this tournament page<br/>
                                2. Click "Join Team"<br/>
                                3. Enter the team code: <code>{selectedTeam.teamCode}</code>
                              </small>
                            </Alert>
                          )}
                          
                          {selectedTeam.members.length === tournament.teamSize && selectedTeam.paymentStatus === 'pending' && (
                            <Alert variant="success" className="mt-3">
                              <strong>✅ Team Complete!</strong><br/>
                              All {tournament.teamSize} members have joined. The captain can now pay the entry fee.
                            </Alert>
                          )}
                        </Col>
                      </Row>
                    </div>
                  )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTeamDetails(false)}>
            Close
          </Button>
          {selectedTeam && selectedTeam.paymentStatus === 'paid' && (
            <Button 
              variant="primary" 
              onClick={() => {
                setShowTeamDetails(false);
                navigate(`/team-booking/${selectedTeam._id}`);
              }}
            >
              View NFT Ticket
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default TeamRegistration;
