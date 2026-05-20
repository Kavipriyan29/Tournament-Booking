import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Badge, Modal, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const BracketGenerator = ({ tournament, onBracketGenerated }) => {
  const { user } = useAuth();
  const [bracket, setBracket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [bracketType, setBracketType] = useState('single-elimination');
  const [currentRound, setCurrentRound] = useState(0);
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchResult, setMatchResult] = useState({ winner: '', score: '' });
  const [teams, setTeams] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  // Check if current user is the tournament creator
  const isTournamentCreator = user && tournament && user.id === tournament.createdBy._id;

  // Helper function to get participant name
  const getParticipantName = (participant) => {
    if (!participant) return null;
    
    if (tournament.isTeamTournament) {
      // For teams, return team name
      return participant.name;
    } else {
      // For individuals, return user name
      return participant.name || participant.userId?.name;
    }
  };

  // Fetch real participants (teams or individuals) when tournament changes
  useEffect(() => {
    if (tournament) {
      fetchParticipants();
    }
  }, [tournament]);

  // Fetch participants based on tournament type
  const fetchParticipants = async () => {
    setLoadingParticipants(true);
    try {
      console.log('Current user:', user);
      console.log('User role:', user?.role);
      
      if (tournament.isTeamTournament) {
        // Fetch teams for team tournaments
        console.log('Fetching teams for tournament:', tournament._id);
        const response = await axios.get(`/api/teams/tournament/${tournament._id}`);
        console.log('Teams response:', response.data);
        const teamData = response.data.teams.filter(team => team.paymentStatus === 'paid');
        setTeams(teamData);
        setParticipants(teamData);
      } else {
        // Fetch individual participants for individual tournaments
        console.log('Fetching participants for tournament:', tournament._id);
        const response = await axios.get(`/api/tournaments/${tournament._id}/participants`);
        console.log('Participants response:', response.data);
        const participantData = response.data.participants || [];
        setParticipants(participantData);
        setTeams([]);
      }
    } catch (error) {
      console.error('Failed to fetch participants:', error);
      console.error('Error details:', error.response?.data);
      if (error.response?.status === 403) {
        toast.error(`Access denied. Current user role: ${user?.role || 'unknown'}. Admin role required.`);
      } else {
        toast.error('Failed to fetch participants');
      }
    } finally {
      setLoadingParticipants(false);
    }
  };

  // Generate bracket based on participants
  const generateBracket = () => {
    if (!participants || participants.length < 2) {
      toast.error('Need at least 2 participants to generate bracket');
      return;
    }

    setLoading(true);
    
    try {
      const bracketData = createBracket(participants, bracketType);
      setBracket(bracketData);
      setCurrentRound(0);
      toast.success('Bracket generated successfully!');
      setShowGenerateModal(false);
      
      if (onBracketGenerated) {
        onBracketGenerated(bracketData);
      }
    } catch (error) {
      toast.error('Failed to generate bracket');
      console.error('Bracket generation error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Create bracket structure
  const createBracket = (participants, type) => {
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    
    if (type === 'single-elimination') {
      return createSingleEliminationBracket(shuffled);
    } else if (type === 'double-elimination') {
      return createDoubleEliminationBracket(shuffled);
    } else if (type === 'round-robin') {
      return createRoundRobinBracket(shuffled);
    }
    
    return createSingleEliminationBracket(shuffled);
  };

  // Single elimination bracket
  const createSingleEliminationBracket = (participants) => {
    const rounds = [];
    let currentRound = [...participants];
    let roundNumber = 1;

    while (currentRound.length > 1) {
      const matches = [];
      
      for (let i = 0; i < currentRound.length; i += 2) {
        const match = {
          id: `r${roundNumber}m${Math.floor(i/2) + 1}`,
          round: roundNumber,
          player1: currentRound[i] || null,
          player2: currentRound[i + 1] || null,
          winner: null,
          score: null,
          status: 'pending',
          nextMatch: null
        };
        
        matches.push(match);
      }

      rounds.push({
        round: roundNumber,
        matches: matches,
        isComplete: false
      });

      // Prepare next round
      const nextRound = [];
      for (let i = 0; i < matches.length; i += 2) {
        nextRound.push(null); // Will be filled by winners
      }
      
      currentRound = nextRound;
      roundNumber++;
    }

    return {
      type: 'single-elimination',
      rounds: rounds,
      totalRounds: roundNumber - 1,
      status: 'active'
    };
  };

  // Double elimination bracket
  const createDoubleEliminationBracket = (participants) => {
    // Simplified double elimination - can be expanded
    const winnersBracket = createSingleEliminationBracket(participants);
    const losersBracket = createSingleEliminationBracket(participants);
    
    return {
      type: 'double-elimination',
      winnersBracket: winnersBracket,
      losersBracket: losersBracket,
      status: 'active'
    };
  };

  // Round robin bracket
  const createRoundRobinBracket = (participants) => {
    const matches = [];
    let matchId = 1;

    for (let i = 0; i < participants.length; i++) {
      for (let j = i + 1; j < participants.length; j++) {
        matches.push({
          id: `rr${matchId}`,
          player1: participants[i],
          player2: participants[j],
          winner: null,
          score: null,
          status: 'pending'
        });
        matchId++;
      }
    }

    return {
      type: 'round-robin',
      matches: matches,
      status: 'active'
    };
  };

  // Handle match result
  const handleMatchResult = () => {
    if (!selectedMatch || !matchResult.winner) {
      toast.error('Please select a winner');
      return;
    }

    const updatedBracket = { ...bracket };
    
    if (bracket.type === 'round-robin') {
      const matchIndex = updatedBracket.matches.findIndex(m => m.id === selectedMatch.id);
      if (matchIndex !== -1) {
        updatedBracket.matches[matchIndex].winner = matchResult.winner;
        updatedBracket.matches[matchIndex].score = matchResult.score;
        updatedBracket.matches[matchIndex].status = 'completed';
      }
    } else {
      // Handle elimination brackets
      const roundIndex = updatedBracket.rounds.findIndex(r => r.round === selectedMatch.round);
      if (roundIndex !== -1) {
        const matchIndex = updatedBracket.rounds[roundIndex].matches.findIndex(m => m.id === selectedMatch.id);
        if (matchIndex !== -1) {
          updatedBracket.rounds[roundIndex].matches[matchIndex].winner = matchResult.winner;
          updatedBracket.rounds[roundIndex].matches[matchIndex].score = matchResult.score;
          updatedBracket.rounds[roundIndex].matches[matchIndex].status = 'completed';
        }
      }
    }

    setBracket(updatedBracket);
    setShowMatchModal(false);
    setMatchResult({ winner: '', score: '' });
    toast.success('Match result recorded!');
  };

  // Render bracket
  const renderBracket = () => {
    if (!bracket) return null;

    if (bracket.type === 'round-robin') {
      return renderRoundRobinBracket();
    } else {
      return renderEliminationBracket();
    }
  };

  // Render round robin bracket
  const renderRoundRobinBracket = () => {
    return (
      <div className="round-robin-bracket">
        <h4>Round Robin Tournament</h4>
        <Row>
          {bracket.matches.map((match) => (
            <Col key={match.id} md={6} lg={4} className="mb-3">
              <Card className={`match-card ${match.status}`}>
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <Badge bg={match.status === 'completed' ? 'success' : 'secondary'}>
                      {match.status}
                    </Badge>
                    <Button
                      size="sm"
                      variant="outline-primary"
                      onClick={() => {
                        setSelectedMatch(match);
                        setShowMatchModal(true);
                      }}
                      disabled={match.status === 'completed'}
                    >
                      {match.status === 'completed' ? 'Completed' : 'Record Result'}
                    </Button>
                  </div>
                  
                  <div className="match-players">
                    <div className={`player ${match.winner === getParticipantName(match.player1) ? 'winner' : ''}`}>
                      {getParticipantName(match.player1) || 'TBD'}
                    </div>
                    <div className="vs">VS</div>
                    <div className={`player ${match.winner === getParticipantName(match.player2) ? 'winner' : ''}`}>
                      {getParticipantName(match.player2) || 'TBD'}
                    </div>
                  </div>
                  
                  {match.score && (
                    <div className="match-score text-center mt-2">
                      <strong>{match.score}</strong>
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    );
  };

  // Render elimination bracket
  const renderEliminationBracket = () => {
    return (
      <div className="elimination-bracket">
        <h4>Single Elimination Tournament</h4>
        {bracket.rounds.map((round) => (
          <div key={round.round} className="bracket-round mb-4">
            <h5>Round {round.round}</h5>
            <Row>
              {round.matches.map((match) => (
                <Col key={match.id} md={6} lg={4} className="mb-3">
                  <Card className={`match-card ${match.status}`}>
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <Badge bg={match.status === 'completed' ? 'success' : 'secondary'}>
                          {match.status}
                        </Badge>
                        {isTournamentCreator && (
                          <Button
                            size="sm"
                            variant="outline-primary"
                            onClick={() => {
                              setSelectedMatch(match);
                              setShowMatchModal(true);
                            }}
                            disabled={match.status === 'completed' || !match.player1 || !match.player2}
                          >
                            {match.status === 'completed' ? 'Completed' : 'Record Result'}
                          </Button>
                        )}
                      </div>
                      
                      <div className="match-players">
                        <div className={`player ${match.winner === getParticipantName(match.player1) ? 'winner' : ''}`}>
                          {getParticipantName(match.player1) || 'TBD'}
                        </div>
                        <div className="vs">VS</div>
                        <div className={`player ${match.winner === getParticipantName(match.player2) ? 'winner' : ''}`}>
                          {getParticipantName(match.player2) || 'TBD'}
                        </div>
                      </div>
                      
                      {match.score && (
                        <div className="match-score text-center mt-2">
                          <strong>{match.score}</strong>
                        </div>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Container>
      <Row>
        <Col>
          <Card>
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h3>Tournament Bracket</h3>
              {!bracket && isTournamentCreator && (
                <Button 
                  variant="primary" 
                  onClick={() => setShowGenerateModal(true)}
                  disabled={!participants || participants.length < 2}
                >
                  Generate Bracket
                </Button>
              )}
            </Card.Header>
            
            <Card.Body>
              {loadingParticipants ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading participants...</span>
                  </div>
                  <p className="mt-2">Loading participants...</p>
                </div>
              ) : !bracket ? (
                <Alert variant="info" className="text-center">
                  <h5>No Bracket Generated</h5>
                  {isTournamentCreator ? (
                    <>
                      <p>Generate a tournament bracket to start the competition.</p>
                      <p><strong>Participants:</strong> {participants?.length || 0}</p>
                    </>
                  ) : (
                    <>
                      <p>Only the tournament creator can generate brackets.</p>
                      <p><strong>Participants:</strong> {participants?.length || 0}</p>
                    </>
                  )}
                  {participants?.length > 0 && (
                    <div className="mt-3">
                      <h6>Available Participants:</h6>
                      <ul className="list-unstyled">
                        {participants.map((participant, index) => (
                          <li key={index}>
                            {tournament.isTeamTournament ? (
                              <span>🏆 {participant.name} (Team)</span>
                            ) : (
                              <span>👤 {getParticipantName(participant)}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Alert>
              ) : (
                renderBracket()
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Generate Bracket Modal */}
      <Modal show={showGenerateModal} onHide={() => setShowGenerateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Generate Tournament Bracket</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Bracket Type</Form.Label>
              <Form.Select 
                value={bracketType} 
                onChange={(e) => setBracketType(e.target.value)}
              >
                <option value="single-elimination">Single Elimination</option>
                <option value="double-elimination">Double Elimination</option>
                <option value="round-robin">Round Robin</option>
              </Form.Select>
            </Form.Group>
            
            <div className="bracket-info">
              <h6>Bracket Information:</h6>
              <ul>
                <li><strong>Participants:</strong> {participants?.length || 0}</li>
                <li><strong>Type:</strong> {bracketType.replace('-', ' ').toUpperCase()}</li>
                {bracketType === 'single-elimination' && (
                  <li><strong>Rounds:</strong> {Math.ceil(Math.log2(participants?.length || 2))}</li>
                )}
                {bracketType === 'round-robin' && (
                  <li><strong>Matches:</strong> {((participants?.length || 0) * ((participants?.length || 0) - 1)) / 2}</li>
                )}
              </ul>
            </div>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowGenerateModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={generateBracket} disabled={loading}>
            {loading ? 'Generating...' : 'Generate Bracket'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Match Result Modal */}
      <Modal show={showMatchModal} onHide={() => setShowMatchModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Record Match Result</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedMatch && (
            <Form>
              <div className="match-preview mb-3">
                <h6>Match:</h6>
                <div className="d-flex justify-content-between">
                  <span>{getParticipantName(selectedMatch.player1) || 'TBD'}</span>
                  <span>VS</span>
                  <span>{getParticipantName(selectedMatch.player2) || 'TBD'}</span>
                </div>
              </div>
              
              <Form.Group className="mb-3">
                <Form.Label>Winner</Form.Label>
                <Form.Select 
                  value={matchResult.winner} 
                  onChange={(e) => setMatchResult({...matchResult, winner: e.target.value})}
                >
                  <option value="">Select Winner</option>
                  <option value={getParticipantName(selectedMatch.player1)}>{getParticipantName(selectedMatch.player1)}</option>
                  <option value={getParticipantName(selectedMatch.player2)}>{getParticipantName(selectedMatch.player2)}</option>
                </Form.Select>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Score (Optional)</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="e.g., 2-1, 3-0"
                  value={matchResult.score}
                  onChange={(e) => setMatchResult({...matchResult, score: e.target.value})}
                />
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowMatchModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleMatchResult}>
            Record Result
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default BracketGenerator;
