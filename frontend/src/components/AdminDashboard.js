import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert, Modal, Form, Tab, Tabs } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import BracketGenerator from './BracketGenerator';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import { useAuth } from '../contexts/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [activeTab, setActiveTab] = useState('tournaments');
  const [selectedTournamentForBracket, setSelectedTournamentForBracket] = useState(null);
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: '',
    period: 'all' // all, week, month, custom
  });
  const [tournamentFilter, setTournamentFilter] = useState('all'); // all, or specific tournament ID
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    date: '',
    entryFee: '',
    maxParticipants: '',
    teamSize: 1,
    maxTeams: 0,
    manualPrizePool: '',
    useManualPrizePool: false
  });
  const [stats, setStats] = useState({
    totalTournaments: 0,
    totalBookings: 0,
    totalPrizePool: 0
  });

  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
    date: '',
    entryFee: '',
    maxParticipants: '',
    teamSize: 1,
    maxTeams: 0,
    manualPrizePool: '',
    useManualPrizePool: false
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchTournaments();
      fetchStats();
      fetchPaymentHistory();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchTournaments = async () => {
    try {
      if (!user) {
        setError('Please log in to view tournaments');
        setLoading(false);
        return;
      }
      
      const response = await axios.get('/api/tournaments');
      console.log('Current user:', user);
      console.log('Tournaments:', response.data);
      response.data.forEach(tournament => {
        console.log(`Tournament: ${tournament.name}, Created by: ${JSON.stringify(tournament.createdBy)} (${typeof tournament.createdBy}), User ID: ${user?.id} (${typeof user?.id}), Match: ${tournament.createdBy === user?.id}`);
      });
      setTournaments(response.data);
    } catch (error) {
      console.error('Fetch tournaments error:', error);
      if (error.response?.status === 401) {
        setError('Please log in to view tournaments');
        toast.error('Please log in to view tournaments');
      } else if (error.response?.status === 403 && error.response?.data?.message?.includes('pending approval')) {
        setError('Your admin access is pending approval from Super Admin. Please wait for approval.');
        toast.error('Admin access pending approval');
      } else {
        setError('Failed to fetch tournaments');
        toast.error('Failed to fetch tournaments');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      if (!user) return;
      
      const [tournamentsRes, bookingsRes] = await Promise.all([
        axios.get('/api/tournaments'),
        axios.get('/api/bookings')
      ]);

      const totalTournaments = tournamentsRes.data.length;
      const totalBookings = bookingsRes.data.length;
      
      // Calculate total prize pool excluding cancelled tournaments
      const totalPrizePool = tournamentsRes.data
        .filter(tournament => tournament.status !== 'cancelled')
        .reduce((sum, t) => sum + t.prizePool, 0);

      setStats({ totalTournaments, totalBookings, totalPrizePool });
    } catch (error) {
      if (error.response?.status === 403 && error.response?.data?.message?.includes('pending approval')) {
        // Don't show error for pending approval, it's already handled in fetchTournaments
        console.log('Admin access pending approval');
      } else {
        console.error('Failed to fetch stats:', error);
      }
    }
  };

  const fetchPaymentHistory = async () => {
    setHistoryLoading(true);
    try {
      if (!user) {
        setHistoryLoading(false);
        return;
      }
      
      console.log('Fetching payment history...');
      const [bookingsRes, teamsRes] = await Promise.all([
        axios.get('/api/bookings'),
        axios.get('/api/teams')
      ]);

      console.log('Bookings response:', bookingsRes.data);
      console.log('Teams response:', teamsRes.data);

      // Filter payments to only show tournaments created by this admin
      const individualPayments = bookingsRes.data
        .filter(booking => booking.tournamentId?.createdBy?._id === user?.id)
        .map(booking => ({
          id: booking._id,
          type: 'individual',
          tournamentId: booking.tournamentId?._id,
          tournamentName: booking.tournamentId?.name || 'Unknown Tournament',
          tournamentDate: booking.tournamentId?.date,
          tournamentEntryFee: booking.tournamentId?.entryFee,
          tournamentPrizePool: booking.tournamentId?.prizePool,
          tournamentStatus: booking.tournamentId?.status,
          participantName: booking.userId?.name || 'Unknown User',
          participantEmail: booking.userId?.email || 'Unknown Email',
          amount: booking.amount,
          paymentId: booking.paymentId,
          status: booking.status,
          createdAt: booking.createdAt,
          nftTokenId: booking.nftTokenId,
          nftContractAddress: booking.nftContractAddress
        }));

      const teamPayments = teamsRes.data.teams
        .filter(team => team.paymentStatus === 'paid' && team.tournamentId?.createdBy?._id === user?.id)
        .map(team => ({
          id: team._id,
          type: 'team',
          tournamentId: team.tournamentId?._id,
          tournamentName: team.tournamentId?.name || 'Unknown Tournament',
          tournamentDate: team.tournamentId?.date,
          tournamentEntryFee: team.tournamentId?.entryFee,
          tournamentPrizePool: team.tournamentId?.prizePool,
          tournamentStatus: team.tournamentId?.status,
          participantName: team.name,
          participantEmail: team.captain?.email || 'Unknown Email',
          amount: team.amount,
          paymentId: team.paymentId,
          status: team.paymentStatus,
          createdAt: team.createdAt,
          nftTokenId: team.nftTokenId,
          nftContractAddress: team.nftContractAddress,
          teamMembers: team.members?.map(member => member.name).join(', ') || 'Unknown Members'
        }));
      const allPayments = [...individualPayments, ...teamPayments]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      console.log('Individual payments:', individualPayments);
      console.log('Team payments:', teamPayments);
      console.log('All payments:', allPayments);

      setPaymentHistory(allPayments);
    } catch (error) {
      console.error('Failed to fetch payment history:', error);
      if (error.response?.status === 401) {
        toast.error('Please log in to view payment history');
      } else if (error.response?.status === 403 && error.response?.data?.message?.includes('pending approval')) {
        console.log('Admin access pending approval');
      } else {
        toast.error('Failed to fetch payment history');
      }
    } finally {
      setHistoryLoading(false);
    }
  };

  const fetchParticipants = async (tournamentId) => {
    try {
      const response = await axios.get(`/api/tournaments/${tournamentId}/participants`);
      // Handle both individual tournaments (participants) and team tournaments (teams)
      const participants = response.data.participants || response.data.teams || [];
      setParticipants(participants);
    } catch (error) {
      toast.error('Failed to fetch participants');
      setParticipants([]); // Set empty array on error
    }
  };

  const handleCreateTournament = async (e) => {
    e.preventDefault();
    try {
      const createData = { ...createForm };
      
      // For team tournaments, send maxTeams instead of maxParticipants
      if (createForm.teamSize > 1) {
        createData.maxTeams = createForm.maxParticipants;
        delete createData.maxParticipants;
      }
      
      await axios.post('/api/tournaments', createData);
      toast.success('Tournament created successfully!');
      setShowCreateModal(false);
      setCreateForm({ name: '', description: '', date: '', entryFee: '', maxParticipants: '', teamSize: 1, maxTeams: 0, manualPrizePool: '', useManualPrizePool: false });
      fetchTournaments();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create tournament');
    }
  };

  const handleCancelTournament = async (tournamentId) => {
    if (window.confirm('Are you sure you want to cancel this tournament? This will trigger refunds.')) {
      try {
        await axios.post(`/api/tournaments/${tournamentId}/cancel`);
        toast.success('Tournament cancelled successfully!');
        fetchTournaments();
        fetchStats();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to cancel tournament');
      }
    }
  };

  const handleDeleteTournament = async (tournamentId) => {
    if (window.confirm('Are you sure you want to permanently delete this tournament? This action cannot be undone and will also delete all associated bookings.')) {
      try {
        await axios.delete(`/api/tournaments/${tournamentId}`);
        toast.success('Tournament deleted successfully!');
        fetchTournaments();
        fetchStats();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete tournament');
      }
    }
  };

  const handleViewParticipants = (tournament) => {
    setSelectedTournament(tournament);
    fetchParticipants(tournament._id);
    setShowParticipantsModal(true);
  };

  const handleGenerateBracket = (tournament) => {
    setSelectedTournamentForBracket(tournament);
    setActiveTab('bracket');
  };

  const handleBracketGenerated = (bracketData) => {
    // Save bracket data to tournament
    if (selectedTournamentForBracket) {
      // You can implement API call to save bracket data here
      console.log('Bracket generated for tournament:', selectedTournamentForBracket._id, bracketData);
      toast.success('Bracket saved successfully!');
    }
  };

  const handleViewReceipt = (payment) => {
    setSelectedPayment(payment);
    setShowReceiptModal(true);
  };

  const handleViewTournament = (tournamentId) => {
    if (tournamentId) {
      // Find the tournament in the tournaments list
      const tournament = tournaments.find(t => t._id === tournamentId);
      if (tournament) {
        setSelectedTournament(tournament);
        setActiveTab('tournaments');
        toast.info(`Viewing tournament: ${tournament.name}`);
      } else {
        toast.error('Tournament not found');
      }
    } else {
      toast.error('Invalid tournament ID');
    }
  };

  // Filter payments by date range and tournament
  const getFilteredPayments = () => {
    let filtered = [...paymentHistory];

    // Filter by tournament
    if (tournamentFilter !== 'all') {
      filtered = filtered.filter(payment => payment.tournamentId === tournamentFilter);
    }

    // Filter by date range
    if (dateFilter.period === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter(payment => new Date(payment.createdAt) >= weekAgo);
    } else if (dateFilter.period === 'month') {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = filtered.filter(payment => new Date(payment.createdAt) >= monthAgo);
    } else if (dateFilter.period === 'custom' && dateFilter.startDate && dateFilter.endDate) {
      const start = new Date(dateFilter.startDate);
      const end = new Date(dateFilter.endDate);
      end.setHours(23, 59, 59, 999); // Include the end date
      filtered = filtered.filter(payment => {
        const paymentDate = new Date(payment.createdAt);
        return paymentDate >= start && paymentDate <= end;
      });
    }

    return filtered;
  };

  // Quick date filters
  const setQuickFilter = (period) => {
    setDateFilter({ ...dateFilter, period, startDate: '', endDate: '' });
  };

  // Generate PDF receipt for individual payment
  const generatePDFReceipt = (payment) => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('Payment Receipt', 20, 20);
    
    // Company info
    doc.setFontSize(12);
    doc.text('Tournament Management System', 20, 35);
    doc.text('------------------------------------------------', 20, 45);
    
    // Payment details
    doc.setFontSize(14);
    doc.text('Payment Details:', 20, 60);
    doc.setFontSize(12);
    doc.text(`Payment ID: ${payment.paymentId}`, 20, 75);
    doc.text(`Date: ${formatDate(payment.createdAt)}`, 20, 85);
    doc.text(`Amount: ₹${payment.amount}`, 20, 95);
    doc.text(`Status: ${payment.status}`, 20, 105);
    doc.text(`Type: ${payment.type === 'team' ? 'Team Payment' : 'Individual Payment'}`, 20, 115);
    
    // Tournament details
    doc.setFontSize(14);
    doc.text('Tournament Details:', 20, 135);
    doc.setFontSize(12);
    doc.text(`Tournament: ${payment.tournamentName}`, 20, 150);
    doc.text(`Tournament ID: ${payment.tournamentId}`, 20, 160);
    doc.text(`Tournament Date: ${payment.tournamentDate ? formatDate(payment.tournamentDate) : 'N/A'}`, 20, 170);
    doc.text(`Entry Fee: ₹${payment.tournamentEntryFee || 'N/A'}`, 20, 180);
    doc.text(`Prize Pool: ₹${payment.tournamentPrizePool || 'N/A'}`, 20, 190);
    doc.text(`Tournament Status: ${payment.tournamentStatus || 'Unknown'}`, 20, 200);
    doc.text(`Participant: ${payment.participantName}`, 20, 210);
    doc.text(`Email: ${payment.participantEmail}`, 20, 220);
    
    if (payment.type === 'team' && payment.teamMembers) {
      doc.text(`Team Members: ${payment.teamMembers}`, 20, 230);
    }
    
    // NFT details
    if (payment.nftTokenId) {
      doc.setFontSize(14);
      doc.text('NFT Ticket:', 20, 250);
      doc.setFontSize(12);
      doc.text(`Token ID: ${payment.nftTokenId}`, 20, 265);
      if (payment.nftContractAddress) {
        doc.text(`Contract: ${payment.nftContractAddress}`, 20, 275);
      }
    }
    
    // Footer
    doc.setFontSize(10);
    doc.text('Thank you for participating in our tournament!', 20, 290);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 20, 300);
    
    // Save
    doc.save(`receipt_${payment.paymentId}.pdf`);
    toast.success('PDF receipt downloaded');
  };

  // Generate Excel report for filtered payments
  const generateExcelReport = (payments, periodName) => {
    const excelData = payments.map(payment => ({
      'Payment ID': payment.paymentId,
      'Date': formatDate(payment.createdAt),
      'Type': payment.type === 'team' ? 'Team' : 'Individual',
      'Tournament ID': payment.tournamentId,
      'Tournament Name': payment.tournamentName,
      'Tournament Date': payment.tournamentDate ? formatDate(payment.tournamentDate) : 'N/A',
      'Tournament Entry Fee': payment.tournamentEntryFee || 'N/A',
      'Tournament Prize Pool': payment.tournamentPrizePool || 'N/A',
      'Tournament Status': payment.tournamentStatus || 'Unknown',
      'Participant': payment.participantName,
      'Email': payment.participantEmail,
      'Amount': payment.amount,
      'Status': payment.status,
      'NFT Token ID': payment.nftTokenId || 'N/A',
      'Team Members': payment.teamMembers || 'N/A'
    }));

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment History');
    
    // Add summary sheet
    const summary = [
      { Metric: 'Total Payments', Value: payments.length },
      { Metric: 'Total Revenue', Value: `₹${payments.reduce((sum, p) => sum + p.amount, 0)}` },
      { Metric: 'Team Payments', Value: payments.filter(p => p.type === 'team').length },
      { Metric: 'Individual Payments', Value: payments.filter(p => p.type === 'individual').length },
      { Metric: 'Period', Value: periodName },
      { Metric: 'Generated On', Value: new Date().toLocaleString() }
    ];
    
    const summarySheet = XLSX.utils.json_to_sheet(summary);
    XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
    
    XLSX.writeFile(workbook, `payment_report_${periodName}_${Date.now()}.xlsx`);
    toast.success('Excel report downloaded');
  };

  // Generate combined PDF report
  const generatePDFReport = (payments, periodName) => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.text(`Payment Report - ${periodName}`, 20, 20);
    
    // Summary
    const totalAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const teamPayments = payments.filter(p => p.type === 'team').length;
    const individualPayments = payments.filter(p => p.type === 'individual').length;
    
    doc.setFontSize(14);
    doc.text('Summary:', 20, 40);
    doc.setFontSize(12);
    doc.text(`Total Payments: ${payments.length}`, 20, 55);
    doc.text(`Total Revenue: ₹${totalAmount}`, 20, 65);
    doc.text(`Team Payments: ${teamPayments}`, 20, 75);
    doc.text(`Individual Payments: ${individualPayments}`, 20, 85);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 95);
    
    // Payment list
    doc.setFontSize(14);
    doc.text('Payment Details:', 20, 115);
    
    let y = 130;
    payments.forEach((payment, index) => {
      if (y > 250) {
        doc.addPage();
        y = 20;
      }
      
      doc.setFontSize(10);
      doc.text(`${index + 1}. ${payment.participantName} - ₹${payment.amount}`, 20, y);
      doc.text(`   ${payment.tournamentName} (${payment.type})`, 25, y + 8);
      doc.text(`   Tournament Date: ${payment.tournamentDate ? formatDate(payment.tournamentDate) : 'N/A'}`, 25, y + 16);
      doc.text(`   Payment Date: ${formatDate(payment.createdAt)}`, 25, y + 24);
      y += 32;
    });
    
    doc.save(`payment_report_${periodName}_${Date.now()}.pdf`);
    toast.success('PDF report downloaded');
  };

  const handleEditTournament = (tournament) => {
    setSelectedTournament(tournament);
    setEditForm({
      name: tournament.name,
      description: tournament.description || '',
      date: new Date(tournament.date).toISOString().slice(0, 16),
      entryFee: tournament.entryFee,
      maxParticipants: tournament.isTeamTournament ? tournament.maxTeams : tournament.maxParticipants,
      teamSize: tournament.teamSize || 1,
      maxTeams: tournament.maxTeams || 0,
      manualPrizePool: tournament.manualPrizePool || '',
      useManualPrizePool: tournament.useManualPrizePool || false
    });
    setShowEditModal(true);
  };

  const handleUpdateTournament = async (e) => {
    e.preventDefault();
    try {
      const updateData = { ...editForm };
      
      // For team tournaments, send maxTeams instead of maxParticipants
      if (editForm.teamSize > 1) {
        updateData.maxTeams = editForm.maxParticipants;
        delete updateData.maxParticipants;
      }
      
      await axios.put(`/api/tournaments/${selectedTournament._id}`, updateData);
      toast.success('Tournament updated successfully!');
      setShowEditModal(false);
      fetchTournaments();
      fetchStats();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update tournament');
    }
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
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  // Show pending approval message if admin is not approved
  if (error && error.includes('pending approval')) {
    return (
      <Container>
        <Row>
          <Col>
            <div className="text-center mt-5">
              <div className="alert alert-warning" role="alert">
                <h4 className="alert-heading">⏳ Admin Access Pending</h4>
                <p>Your admin access is pending approval from Super Admin.</p>
                <hr />
                <p className="mb-0">Please wait for a Super Admin to review and approve your admin privileges.</p>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container>
      <Row>
        <Col>
          <h1 className="mb-4">Admin Dashboard</h1>
          
          {/* Stats Cards */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="dashboard-stats">
                <div className="stat-item">
                  <div className="stat-number">{stats.totalTournaments}</div>
                  <div className="stat-label">Total Tournaments</div>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="dashboard-stats">
                <div className="stat-item">
                  <div className="stat-number">{stats.totalBookings}</div>
                  <div className="stat-label">Total Bookings</div>
                </div>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="dashboard-stats">
                <div className="stat-item">
                  <div className="stat-number">₹{stats.totalPrizePool}</div>
                  <div className="stat-label">Total Prize Pool</div>
                </div>
              </Card>
            </Col>
          </Row>

          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2>Tournament Management</h2>
            <Button variant="primary" onClick={() => setShowCreateModal(true)}>
              Create New Tournament
            </Button>
          </div>
          
          {error && <Alert variant="danger">{error}</Alert>}

          <Tabs
            activeKey={activeTab}
            onSelect={(k) => setActiveTab(k)}
            className="mb-4"
          >
            <Tab eventKey="tournaments" title="Tournaments">
              <div className="mt-3">
          
          {tournaments.length === 0 ? (
            <Alert variant="info">
              No tournaments created yet. Create your first tournament!
            </Alert>
          ) : (
            <Row>
              {tournaments.map((tournament) => (
                <Col key={tournament._id} md={6} lg={4} className="mb-4">
                  <Card className="tournament-card h-100">
                    <Card.Body className="d-flex flex-column">
                      <Card.Title className="d-flex justify-content-between align-items-start">
                        <span>{tournament.name}</span>
                        {getStatusBadge(tournament.status)}
                      </Card.Title>
                      
                      <Card.Text className="text-muted mb-3">
                        {tournament.description || 'Tournament created by admin'}
                      </Card.Text>
                      
                      <div className="mb-3">
                        <strong>Date:</strong> {formatDate(tournament.date)}
                      </div>
                      
                      <div className="mb-3">
                        <strong>Entry Fee:</strong> ₹{tournament.entryFee}
                      </div>
                      
                      <div className="mb-3">
                        <strong>
                          {tournament.isTeamTournament ? 'Teams' : 'Participants'}:
                        </strong> {
                          tournament.isTeamTournament 
                            ? `${tournament.currentTeams}/${tournament.maxTeams}`
                            : `${tournament.currentParticipants}/${tournament.maxParticipants}`
                        }
                      </div>
                      
                      <div className="mb-3">
                        <strong>Prize Pool:</strong> ₹{tournament.prizePool}
                      </div>
                      
                      <div className="mt-auto">
                        {tournament.createdBy._id === user?.id ? (
                          <Row className="g-2 align-items-end">
                            <Col xs={6} md={2}>
                              <Button 
                                variant="info" 
                                size="sm" 
                                className="w-100"
                                style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}
                                onClick={() => handleViewParticipants(tournament)}
                              >
                                Participants
                              </Button>
                            </Col>
                            <Col xs={6} md={2}>
                              <Button 
                                variant="success" 
                                size="sm" 
                                className="w-100"
                                style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}
                                onClick={() => handleGenerateBracket(tournament)}
                                disabled={
                                  tournament.isTeamTournament 
                                    ? !tournament.teams || tournament.teams.length < 2
                                    : (tournament.participants || []).length < 2
                                }
                                title={
                                  tournament.isTeamTournament 
                                    ? !tournament.teams || tournament.teams.length < 2
                                      ? "Need at least 2 teams to generate bracket"
                                      : ""
                                    : (tournament.participants || []).length < 2
                                      ? "Need at least 2 participants to generate bracket"
                                      : ""
                                }
                              >
                                Bracket
                              </Button>
                            </Col>
                            <Col xs={6} md={2}>
                              <Button 
                                variant="warning" 
                                size="sm" 
                                className="w-100"
                                style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}
                                onClick={() => handleEditTournament(tournament)}
                              >
                                Edit
                              </Button>
                            </Col>
                            {tournament.status === 'upcoming' ? (
                              <Col xs={6} md={3}>
                                <Button 
                                  variant="danger" 
                                  size="sm" 
                                  className="w-100"
                                  style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}
                                  onClick={() => handleCancelTournament(tournament._id)}
                                >
                                  Cancel
                                </Button>
                              </Col>
                            ) : (
                              <Col xs={6} md={3}>
                                <div className="w-100" style={{ height: '32px' }}></div>
                              </Col>
                            )}
                            <Col xs={6} md={3}>
                              <Button 
                                variant="outline-danger" 
                                size="sm" 
                                className="w-100"
                                style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}
                                onClick={() => handleDeleteTournament(tournament._id)}
                              >
                                Delete
                              </Button>
                            </Col>
                          </Row>
                        ) : (
                          <div className="text-center text-muted py-2">
                            <small>You can only view this tournament</small>
                          </div>
                        )}
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>
          )}
              </div>
            </Tab>
            
            <Tab eventKey="bracket" title="Bracket Generator">
              <div className="mt-3">
                {selectedTournamentForBracket ? (
                  <BracketGenerator 
                    tournament={selectedTournamentForBracket}
                    onBracketGenerated={handleBracketGenerated}
                  />
                ) : (
                  <Alert variant="info" className="text-center">
                    <h5>Select a Tournament</h5>
                    <p>Choose a tournament from the Tournaments tab to generate its bracket.</p>
                  </Alert>
                )}
              </div>
            </Tab>

            <Tab eventKey="history" title="Payment History">
              <div className="mt-3">
                {/* Header with title and refresh */}
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5>Payment History & Reports</h5>
                  <Button 
                    variant="outline-primary" 
                    size="sm" 
                    onClick={fetchPaymentHistory}
                    disabled={historyLoading}
                  >
                    {historyLoading ? 'Refreshing...' : 'Refresh'}
                  </Button>
                </div>

                {/* Filters */}
                <Card className="mb-4">
                  <Card.Header>
                    <h6>Filter Payments</h6>
                  </Card.Header>
                  <Card.Body>
                    <Row className="align-items-end">
                      <Col md={4}>
                        {/* Tournament Filter */}
                        <Form.Group className="mb-0">
                          <Form.Label className="mb-2">Tournament</Form.Label>
                          <Form.Select
                            value={tournamentFilter}
                            onChange={(e) => setTournamentFilter(e.target.value)}
                            className="w-100"
                          >
                            <option value="all">All My Tournaments</option>
                            {tournaments.filter(tournament => tournament.createdBy._id === user?.id).map(tournament => (
                              <option key={tournament._id} value={tournament._id}>
                                {tournament.name}
                              </option>
                            ))}
                          </Form.Select>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        {/* Date Filter */}
                        <Form.Group className="mb-0">
                          <Form.Label className="mb-2">Time Period</Form.Label>
                          <div className="d-flex gap-1 flex-wrap">
                            <Button
                              variant={dateFilter.period === 'all' ? 'primary' : 'outline-primary'}
                              size="sm"
                              onClick={() => setQuickFilter('all')}
                              className="flex-fill"
                            >
                              All
                            </Button>
                            <Button
                              variant={dateFilter.period === 'week' ? 'primary' : 'outline-primary'}
                              size="sm"
                              onClick={() => setQuickFilter('week')}
                              className="flex-fill"
                            >
                              7 Days
                            </Button>
                            <Button
                              variant={dateFilter.period === 'month' ? 'primary' : 'outline-primary'}
                              size="sm"
                              onClick={() => setQuickFilter('month')}
                              className="flex-fill"
                            >
                              30 Days
                            </Button>
                            <Button
                              variant={dateFilter.period === 'custom' ? 'primary' : 'outline-primary'}
                              size="sm"
                              onClick={() => setQuickFilter('custom')}
                              className="flex-fill"
                            >
                              Custom
                            </Button>
                          </div>
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        {/* Export Buttons */}
                        <Form.Group className="mb-0">
                          <Form.Label className="mb-2">Export</Form.Label>
                          <div className="d-flex gap-2">
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => {
                                const filtered = getFilteredPayments();
                                const tournamentName = tournamentFilter === 'all' ? 'all_tournaments' : 
                                                     tournaments.find(t => t._id === tournamentFilter)?.name || 'selected_tournament';
                                const periodName = dateFilter.period === 'all' ? 'all_time' : 
                                                 dateFilter.period === 'week' ? 'last_7_days' :
                                                 dateFilter.period === 'month' ? 'last_30_days' :
                                                 'custom_range';
                                generateExcelReport(filtered, `${tournamentName}_${periodName}`);
                              }}
                              disabled={getFilteredPayments().length === 0}
                              className="flex-fill"
                            >
                              📊 Excel
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => {
                                const filtered = getFilteredPayments();
                                const tournamentName = tournamentFilter === 'all' ? 'All Tournaments' : 
                                                     tournaments.find(t => t._id === tournamentFilter)?.name || 'Selected Tournament';
                                const periodName = dateFilter.period === 'all' ? 'All Time' : 
                                                 dateFilter.period === 'week' ? 'Last 7 Days' :
                                                 dateFilter.period === 'month' ? 'Last 30 Days' :
                                                 'Custom Range';
                                generatePDFReport(filtered, `${tournamentName} - ${periodName}`);
                              }}
                              disabled={getFilteredPayments().length === 0}
                              className="flex-fill"
                            >
                              📄 PDF
                            </Button>
                          </div>
                        </Form.Group>
                      </Col>
                    </Row>

                    {/* Custom Date Range */}
                    {dateFilter.period === 'custom' && (
                      <Row className="mt-3">
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>Start Date</Form.Label>
                            <Form.Control
                              type="date"
                              value={dateFilter.startDate}
                              onChange={(e) => setDateFilter({...dateFilter, startDate: e.target.value})}
                            />
                          </Form.Group>
                        </Col>
                        <Col md={6}>
                          <Form.Group>
                            <Form.Label>End Date</Form.Label>
                            <Form.Control
                              type="date"
                              value={dateFilter.endDate}
                              onChange={(e) => setDateFilter({...dateFilter, endDate: e.target.value})}
                            />
                          </Form.Group>
                        </Col>
                      </Row>
                    )}
                  </Card.Body>
                </Card>

                {historyLoading ? (
                  <div className="text-center py-4">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : getFilteredPayments().length === 0 ? (
                  <Alert variant="info">
                    {paymentHistory.length === 0 ? 'No payment history found.' : 'No payments found for the selected period.'}
                  </Alert>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-striped">
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Type</th>
                          <th>Tournament</th>
                          <th>Tournament Details</th>
                          <th>Participant</th>
                          <th>Amount</th>
                          <th>Payment ID</th>
                          <th>Status</th>
                          <th>NFT</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {getFilteredPayments().map((payment) => (
                          <tr key={payment.id}>
                            <td>{formatDate(payment.createdAt)}</td>
                            <td>
                              <Badge bg={payment.type === 'team' ? 'info' : 'primary'}>
                                {payment.type === 'team' ? 'Team' : 'Individual'}
                              </Badge>
                            </td>
                            <td>
                              <div>
                                <strong>{payment.tournamentName}</strong>
                                <br />
                                <small className="text-muted">ID: {payment.tournamentId}</small>
                                <br />
                                <Button
                                  variant="outline-primary"
                                  size="sm"
                                  className="mt-1"
                                  onClick={() => handleViewTournament(payment.tournamentId)}
                                >
                                  View Tournament
                                </Button>
                              </div>
                            </td>
                            <td>
                              <div className="small">
                                <div><strong>Date:</strong> {payment.tournamentDate ? formatDate(payment.tournamentDate) : 'N/A'}</div>
                                <div><strong>Entry Fee:</strong> ₹{payment.tournamentEntryFee || 'N/A'}</div>
                                <div><strong>Prize Pool:</strong> ₹{payment.tournamentPrizePool || 'N/A'}</div>
                                <div>
                                  <strong>Status:</strong> 
                                  <Badge 
                                    bg={payment.tournamentStatus === 'active' ? 'success' : 
                                        payment.tournamentStatus === 'completed' ? 'info' : 'warning'} 
                                    className="ms-1"
                                  >
                                    {payment.tournamentStatus || 'Unknown'}
                                  </Badge>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div>
                                <strong>{payment.participantName}</strong>
                                <br />
                                <small className="text-muted">{payment.participantEmail}</small>
                                {payment.type === 'team' && payment.teamMembers && (
                                  <div>
                                    <small className="text-info">Members: {payment.teamMembers}</small>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td>₹{payment.amount}</td>
                            <td>
                              <code className="small">{payment.paymentId}</code>
                            </td>
                            <td>
                              <Badge bg={payment.status === 'paid' ? 'success' : 'warning'}>
                                {payment.status}
                              </Badge>
                            </td>
                            <td>
                              {payment.nftTokenId ? (
                                <div>
                                  <Badge bg="secondary" className="small">NFT #{payment.nftTokenId}</Badge>
                                  {payment.nftContractAddress && (
                                    <div>
                                      <small className="text-muted">
                                        {payment.nftContractAddress.slice(0, 6)}...{payment.nftContractAddress.slice(-4)}
                                      </small>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <span className="text-muted">-</span>
                              )}
                            </td>
                            <td>
                              <div className="d-flex gap-1">
                                <Button
                                  variant="outline-info"
                                  size="sm"
                                  onClick={() => handleViewReceipt(payment)}
                                >
                                  View
                                </Button>
                                <Button
                                  variant="outline-success"
                                  size="sm"
                                  onClick={() => generatePDFReceipt(payment)}
                                >
                                  PDF
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Payment Summary */}
                {getFilteredPayments().length > 0 && (
                  <Card className="mt-4">
                    <Card.Header>
                      <h6>
                        Payment Summary
                        {tournamentFilter !== 'all' && (
                          <span className="text-muted ms-2">
                            - {tournaments.filter(t => t.createdBy._id === user?.id).find(t => t._id === tournamentFilter)?.name}
                          </span>
                        )}
                      </h6>
                    </Card.Header>
                    <Card.Body>
                      <Row>
                        <Col md={3}>
                          <div className="text-center">
                            <h4 className="text-primary">{getFilteredPayments().length}</h4>
                            <small className="text-muted">Total Payments</small>
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="text-center">
                            <h4 className="text-success">
                              ₹{getFilteredPayments().reduce((sum, payment) => sum + payment.amount, 0)}
                            </h4>
                            <small className="text-muted">Total Revenue</small>
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="text-center">
                            <h4 className="text-info">
                              {getFilteredPayments().filter(p => p.type === 'team').length}
                            </h4>
                            <small className="text-muted">Team Payments</small>
                          </div>
                        </Col>
                        <Col md={3}>
                          <div className="text-center">
                            <h4 className="text-warning">
                              {getFilteredPayments().filter(p => p.type === 'individual').length}
                            </h4>
                            <small className="text-muted">Individual Payments</small>
                          </div>
                        </Col>
                      </Row>
                    </Card.Body>
                  </Card>
                )}
              </div>
            </Tab>
          </Tabs>
        </Col>
      </Row>

      {/* Create Tournament Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Create New Tournament</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleCreateTournament}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Tournament Name</Form.Label>
              <Form.Control
                type="text"
                value={createForm.name}
                onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                required
                placeholder="Enter tournament name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={createForm.description}
                onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                placeholder="Enter tournament description"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date & Time</Form.Label>
              <Form.Control
                type="datetime-local"
                value={createForm.date}
                onChange={(e) => setCreateForm({...createForm, date: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Entry Fee (₹)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.01"
                value={createForm.entryFee}
                onChange={(e) => setCreateForm({...createForm, entryFee: e.target.value})}
                required
                placeholder="Enter entry fee"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Team Size</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={createForm.teamSize || 1}
                onChange={(e) => setCreateForm({...createForm, teamSize: e.target.value})}
                required
                placeholder="Enter team size (1 for individual)"
              />
              <Form.Text className="text-muted">
                1 for individual tournaments, 2+ for team tournaments
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Max Participants/Teams</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={createForm.maxParticipants}
                onChange={(e) => setCreateForm({...createForm, maxParticipants: e.target.value})}
                required
                placeholder="Enter maximum participants or teams"
              />
              <Form.Text className="text-muted">
                For individual tournaments: max participants. For team tournaments: max teams.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Set Manual Prize Pool"
                checked={createForm.useManualPrizePool}
                onChange={(e) => setCreateForm({...createForm, useManualPrizePool: e.target.checked})}
              />
              <Form.Text className="text-muted">
                If unchecked, prize pool will be calculated automatically (Entry Fee × Participants)
              </Form.Text>
            </Form.Group>

            {createForm.useManualPrizePool && (
              <Form.Group className="mb-3">
                <Form.Label>Prize Pool (₹)</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  value={createForm.manualPrizePool}
                  onChange={(e) => setCreateForm({...createForm, manualPrizePool: e.target.value})}
                  placeholder="Enter prize pool amount"
                />
                <Form.Text className="text-muted">
                  This will be the fixed prize pool regardless of participants
                </Form.Text>
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Create Tournament
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Participants Modal */}
      <Modal show={showParticipantsModal} onHide={() => setShowParticipantsModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Participants - {selectedTournament?.name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {(participants || []).length === 0 ? (
            <Alert variant="info">No participants yet.</Alert>
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    {selectedTournament?.isTeamTournament ? (
                      <>
                        <th>Team Name</th>
                        <th>Captain</th>
                        <th>Members</th>
                        <th>Payment Status</th>
                      </>
                    ) : (
                      <>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Booking Date</th>
                        <th>Status</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {(participants || []).map((item) => (
                    <tr key={item._id}>
                      {selectedTournament?.isTeamTournament ? (
                        <>
                          <td>{item.name}</td>
                          <td>{item.captain.name}</td>
                          <td>
                            {item.members.map((member, index) => (
                              <span key={member._id}>
                                {member.name}
                                {index < item.members.length - 1 && ', '}
                              </span>
                            ))}
                          </td>
                          <td>
                            <Badge bg={item.paymentStatus === 'paid' ? 'success' : 'warning'}>
                              {item.paymentStatus}
                            </Badge>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>{item.userId.name}</td>
                          <td>{item.userId.email}</td>
                          <td>{formatDate(item.createdAt)}</td>
                          <td>
                            <Badge bg={item.status === 'paid' ? 'success' : 'warning'}>
                              {item.status}
                            </Badge>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowParticipantsModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Edit Tournament Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Tournament</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleUpdateTournament}>
          <Modal.Body>
            <Form.Group className="mb-3">
              <Form.Label>Tournament Name</Form.Label>
              <Form.Control
                type="text"
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                required
                placeholder="Enter tournament name"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                placeholder="Enter tournament description"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Date & Time</Form.Label>
              <Form.Control
                type="datetime-local"
                value={editForm.date}
                onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Entry Fee (₹)</Form.Label>
              <Form.Control
                type="number"
                min="0"
                step="0.01"
                value={editForm.entryFee}
                onChange={(e) => setEditForm({...editForm, entryFee: e.target.value})}
                required
                placeholder="Enter entry fee"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Team Size</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={editForm.teamSize || 1}
                onChange={(e) => setEditForm({...editForm, teamSize: e.target.value})}
                required
                placeholder="Enter team size (1 for individual)"
              />
              <Form.Text className="text-muted">
                1 for individual tournaments, 2+ for team tournaments
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Max Participants/Teams</Form.Label>
              <Form.Control
                type="number"
                min="1"
                value={editForm.maxParticipants}
                onChange={(e) => setEditForm({...editForm, maxParticipants: e.target.value})}
                required
                placeholder="Enter maximum participants or teams"
              />
              <Form.Text className="text-muted">
                For individual tournaments: max participants. For team tournaments: max teams.
              </Form.Text>
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Set Manual Prize Pool"
                checked={editForm.useManualPrizePool}
                onChange={(e) => setEditForm({...editForm, useManualPrizePool: e.target.checked})}
              />
              <Form.Text className="text-muted">
                If unchecked, prize pool will be calculated automatically (Entry Fee × Participants)
              </Form.Text>
            </Form.Group>

            {editForm.useManualPrizePool && (
              <Form.Group className="mb-3">
                <Form.Label>Prize Pool (₹)</Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  step="0.01"
                  value={editForm.manualPrizePool}
                  onChange={(e) => setEditForm({...editForm, manualPrizePool: e.target.value})}
                  placeholder="Enter prize pool amount"
                />
                <Form.Text className="text-muted">
                  This will be the fixed prize pool regardless of participants
                </Form.Text>
              </Form.Group>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Update Tournament
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Payment Receipt Modal */}
      <Modal show={showReceiptModal} onHide={() => setShowReceiptModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Payment Receipt</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedPayment && (
            <div>
              <Row>
                <Col md={6}>
                  <h6>Payment Details</h6>
                  <p><strong>Payment ID:</strong> {selectedPayment.paymentId}</p>
                  <p><strong>Type:</strong> 
                    <Badge bg={selectedPayment.type === 'team' ? 'info' : 'primary'} className="ms-2">
                      {selectedPayment.type === 'team' ? 'Team Payment' : 'Individual Payment'}
                    </Badge>
                  </p>
                  <p><strong>Amount:</strong> ₹{selectedPayment.amount}</p>
                  <p><strong>Status:</strong> 
                    <Badge bg={selectedPayment.status === 'paid' ? 'success' : 'warning'} className="ms-2">
                      {selectedPayment.status}
                    </Badge>
                  </p>
                  <p><strong>Date:</strong> {formatDate(selectedPayment.createdAt)}</p>
                </Col>
                <Col md={6}>
                  <h6>Tournament Details</h6>
                  <p><strong>Tournament:</strong> {selectedPayment.tournamentName}</p>
                  <p><strong>Participant:</strong> {selectedPayment.participantName}</p>
                  <p><strong>Email:</strong> {selectedPayment.participantEmail}</p>
                  {selectedPayment.type === 'team' && selectedPayment.teamMembers && (
                    <p><strong>Team Members:</strong> {selectedPayment.teamMembers}</p>
                  )}
                </Col>
              </Row>

              {selectedPayment.nftTokenId && (
                <Row className="mt-3">
                  <Col>
                    <h6>NFT Ticket Information</h6>
                    <div className="p-3 border rounded bg-light">
                      <p><strong>NFT Token ID:</strong> {selectedPayment.nftTokenId}</p>
                      {selectedPayment.nftContractAddress && (
                        <p><strong>Contract Address:</strong> 
                          <code className="ms-2">{selectedPayment.nftContractAddress}</code>
                        </p>
                      )}
                      <div className="mt-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => window.open(`https://mumbai.polygonscan.com/token/${selectedPayment.nftContractAddress}?a=${selectedPayment.nftTokenId}`, '_blank')}
                        >
                          View on PolygonScan
                        </Button>
                        <Button
                          variant="outline-secondary"
                          size="sm"
                          className="ms-2"
                          onClick={() => window.open(`https://testnets.opensea.io/assets/mumbai/${selectedPayment.nftContractAddress}/${selectedPayment.nftTokenId}`, '_blank')}
                        >
                          View on OpenSea
                        </Button>
                      </div>
                    </div>
                  </Col>
                </Row>
              )}

              <Row className="mt-3">
                <Col>
                  <h6>Receipt Actions</h6>
                  <div className="d-flex gap-2">
                    <Button
                      variant="outline-primary"
                      size="sm"
                      onClick={() => window.print()}
                    >
                      Print Receipt
                    </Button>
                    <Button
                      variant="outline-success"
                      size="sm"
                      onClick={() => {
                        const receiptData = {
                          paymentId: selectedPayment.paymentId,
                          type: selectedPayment.type,
                          tournament: selectedPayment.tournamentName,
                          participant: selectedPayment.participantName,
                          amount: selectedPayment.amount,
                          date: formatDate(selectedPayment.createdAt),
                          nftTokenId: selectedPayment.nftTokenId
                        };
                        const dataStr = JSON.stringify(receiptData, null, 2);
                        const dataBlob = new Blob([dataStr], {type: 'application/json'});
                        const url = URL.createObjectURL(dataBlob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = `receipt_${selectedPayment.paymentId}.json`;
                        link.click();
                      }}
                    >
                      Download Receipt
                    </Button>
                  </div>
                </Col>
              </Row>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReceiptModal(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default AdminDashboard;
