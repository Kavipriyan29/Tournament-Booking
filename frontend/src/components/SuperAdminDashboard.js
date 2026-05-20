import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Table, Modal, Form, Alert, Badge, Tab, Tabs } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axios from 'axios';

const SuperAdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [adminRequests, setAdminRequests] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [platformStats, setPlatformStats] = useState({});
  const [tournamentRequests, setTournamentRequests] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showRejectionModal, setShowRejectionModal] = useState(false);
  const [showSuspensionModal, setShowSuspensionModal] = useState(false);
  const [showRemovalModal, setShowRemovalModal] = useState(false);
  const [showTournamentApprovalModal, setShowTournamentApprovalModal] = useState(false);
  const [showTournamentRejectionModal, setShowTournamentRejectionModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [selectedTournament, setSelectedTournament] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [suspensionReason, setSuspensionReason] = useState('');
  const [removalReason, setRemovalReason] = useState('');
  const [tournamentRejectionReason, setTournamentRejectionReason] = useState('');
  const [showUserSuspensionModal, setShowUserSuspensionModal] = useState(false);
  const [showUserRemovalModal, setShowUserRemovalModal] = useState(false);
  const [userSuspensionReason, setUserSuspensionReason] = useState('');
  const [userRemovalReason, setUserRemovalReason] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [requestsRes, adminsRes, statsRes, tournamentsRes, usersRes] = await Promise.all([
        axios.get('/api/admin-management/admin-requests'),
        axios.get('/api/admin-management/admins'),
        axios.get('/api/admin-management/platform-stats'),
        axios.get('/api/admin-management/tournament-requests'),
        axios.get('/api/admin-management/all-users')
      ]);

      setAdminRequests(requestsRes.data.adminRequests);
      setAdmins(adminsRes.data.admins);
      setPlatformStats(statsRes.data);
      setTournamentRequests(tournamentsRes.data.tournaments);
      setAllUsers(usersRes.data.users);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAdmin = async () => {
    try {
      await axios.post(`/api/admin-management/approve-admin/${selectedAdmin._id}`);
      toast.success('Admin approved successfully');
      setShowApprovalModal(false);
      setSelectedAdmin(null);
      fetchData();
    } catch (error) {
      console.error('Failed to approve admin:', error);
      toast.error('Failed to approve admin');
    }
  };

  const handleRejectAdmin = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/reject-admin/${selectedAdmin._id}`, {
        rejectionReason
      });
      toast.success('Admin rejected successfully');
      setShowRejectionModal(false);
      setSelectedAdmin(null);
      setRejectionReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to reject admin:', error);
      toast.error('Failed to reject admin');
    }
  };

  const handleSuspendAdmin = async () => {
    if (!suspensionReason.trim()) {
      toast.error('Please provide a suspension reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/suspend-admin/${selectedAdmin._id}`, {
        suspensionReason
      });
      toast.success('Admin suspended successfully');
      setShowSuspensionModal(false);
      setSelectedAdmin(null);
      setSuspensionReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to suspend admin:', error);
      toast.error('Failed to suspend admin');
    }
  };

  const handleRemoveAdmin = async () => {
    if (!removalReason.trim()) {
      toast.error('Please provide a removal reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/remove-admin/${selectedAdmin._id}`, {
        removalReason
      });
      toast.success('Admin removed successfully');
      setShowRemovalModal(false);
      setSelectedAdmin(null);
      setRemovalReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to remove admin:', error);
      toast.error('Failed to remove admin');
    }
  };

  const handleApproveTournament = async () => {
    try {
      await axios.post(`/api/admin-management/approve-tournament/${selectedTournament._id}`);
      toast.success('Tournament approved successfully');
      setShowTournamentApprovalModal(false);
      setSelectedTournament(null);
      fetchData();
    } catch (error) {
      console.error('Failed to approve tournament:', error);
      toast.error('Failed to approve tournament');
    }
  };

  const handleRejectTournament = async () => {
    if (!tournamentRejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/reject-tournament/${selectedTournament._id}`, {
        rejectionReason: tournamentRejectionReason
      });
      toast.success('Tournament rejected successfully');
      setShowTournamentRejectionModal(false);
      setSelectedTournament(null);
      setTournamentRejectionReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to reject tournament:', error);
      toast.error('Failed to reject tournament');
    }
  };

  const handleSuspendUser = async () => {
    if (!userSuspensionReason.trim()) {
      toast.error('Please provide a suspension reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/suspend-user/${selectedUser._id}`, {
        suspensionReason: userSuspensionReason
      });
      toast.success('User suspended successfully');
      setShowUserSuspensionModal(false);
      setSelectedUser(null);
      setUserSuspensionReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to suspend user:', error);
      toast.error('Failed to suspend user');
    }
  };

  const handleRemoveUser = async () => {
    if (!userRemovalReason.trim()) {
      toast.error('Please provide a removal reason');
      return;
    }

    try {
      await axios.post(`/api/admin-management/remove-user/${selectedUser._id}`, {
        removalReason: userRemovalReason
      });
      toast.success('User removed successfully');
      setShowUserRemovalModal(false);
      setSelectedUser(null);
      setUserRemovalReason('');
      fetchData();
    } catch (error) {
      console.error('Failed to remove user:', error);
      toast.error('Failed to remove user');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      suspended: 'secondary'
    };
    return <Badge bg={variants[status]}>{status.toUpperCase()}</Badge>;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <Row>
        <Col>
          <h2 className="mb-4">🔐 Super Admin Dashboard</h2>
          
          <Tabs activeKey={activeTab} onSelect={setActiveTab} className="mb-4">
            <Tab eventKey="overview" title="📊 Overview">
              <Row className="mb-4">
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h5 className="text-primary">{platformStats.users?.total || 0}</h5>
                      <p className="mb-0">Total Users</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h5 className="text-success">{platformStats.users?.approvedAdmins || 0}</h5>
                      <p className="mb-0">Approved Admins</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h5 className="text-warning">{platformStats.users?.pendingAdmins || 0}</h5>
                      <p className="mb-0">Pending Admins</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={3}>
                  <Card className="text-center">
                    <Card.Body>
                      <h5 className="text-info">{platformStats.tournaments?.total || 0}</h5>
                      <p className="mb-0">Total Tournaments</p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Tab>

            <Tab eventKey="requests" title="📝 Admin Requests">
              <Card>
                <Card.Header>
                  <h5>Pending Admin Requests</h5>
                </Card.Header>
                <Card.Body>
                  {adminRequests.length === 0 ? (
                    <Alert variant="info">No pending admin requests</Alert>
                  ) : (
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Request Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminRequests.map((admin) => (
                          <tr key={admin._id}>
                            <td>{admin.name}</td>
                            <td>{admin.email}</td>
                            <td>{formatDate(admin.createdAt)}</td>
                            <td>{getStatusBadge(admin.adminStatus)}</td>
                            <td>
                              <Button
                                variant="success"
                                size="sm"
                                className="me-2"
                                onClick={() => {
                                  setSelectedAdmin(admin);
                                  setShowApprovalModal(true);
                                }}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                  setSelectedAdmin(admin);
                                  setShowRejectionModal(true);
                                }}
                              >
                                Reject
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="admins" title="👥 Manage Admins">
              <Card>
                <Card.Header>
                  <h5>All Admins</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Status</th>
                        <th>Approved By</th>
                        <th>Approved Date</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {admins.map((admin) => (
                        <tr key={admin._id}>
                          <td>{admin.name}</td>
                          <td>{admin.email}</td>
                          <td>{getStatusBadge(admin.adminStatus)}</td>
                          <td>{admin.adminApprovedBy?.name || 'N/A'}</td>
                          <td>{admin.adminApprovedAt ? formatDate(admin.adminApprovedAt) : 'N/A'}</td>
                          <td>
                            {admin.adminStatus === 'approved' && (
                              <>
                                <Button
                                  variant="warning"
                                  size="sm"
                                  className="me-2"
                                  onClick={() => {
                                    setSelectedAdmin(admin);
                                    setShowSuspensionModal(true);
                                  }}
                                >
                                  Suspend
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedAdmin(admin);
                                    setShowRemovalModal(true);
                                  }}
                                >
                                  Remove
                                </Button>
                              </>
                            )}
                            {admin.adminRejectionReason && (
                              <Button
                                variant="info"
                                size="sm"
                                className="ms-2"
                                title={admin.adminRejectionReason}
                              >
                                View Reason
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="tournaments" title="🏆 Tournament Approvals">
              <Card>
                <Card.Header>
                  <h5>Pending Tournament Approvals</h5>
                </Card.Header>
                <Card.Body>
                  {tournamentRequests.length === 0 ? (
                    <Alert variant="info">No pending tournament requests</Alert>
                  ) : (
                    <Table responsive>
                      <thead>
                        <tr>
                          <th>Tournament Name</th>
                          <th>Created By</th>
                          <th>Entry Fee</th>
                          <th>Prize Pool</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tournamentRequests.map((tournament) => (
                          <tr key={tournament._id}>
                            <td>{tournament.name}</td>
                            <td>{tournament.createdBy?.name}</td>
                            <td>₹{tournament.entryFee}</td>
                            <td>₹{tournament.prizePool}</td>
                            <td>{formatDate(tournament.date)}</td>
                            <td>{getStatusBadge(tournament.approvalStatus)}</td>
                            <td>
                              <Button
                                variant="success"
                                size="sm"
                                className="me-2"
                                onClick={() => {
                                  setSelectedTournament(tournament);
                                  setShowTournamentApprovalModal(true);
                                }}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => {
                                  setSelectedTournament(tournament);
                                  setShowTournamentRejectionModal(true);
                                }}
                              >
                                Reject
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </Table>
                  )}
                </Card.Body>
              </Card>
            </Tab>

            <Tab eventKey="users" title="👥 User Management">
              <Row>
                <Col md={6}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h5>👤 Regular Users</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table responsive>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Joined Date</th>
                            <th>Last Login</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allUsers.filter(user => user.role === 'user').map((user) => (
                            <tr key={user._id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>
                                {user.isSuspended ? <Badge bg="danger">SUSPENDED</Badge> : 
                                 <Badge bg="success">ACTIVE</Badge>}
                              </td>
                              <td>{formatDate(user.createdAt)}</td>
                              <td>{user.lastLogin ? formatDate(user.lastLogin) : 'Never'}</td>
                              <td>
                                {!user.isSuspended && (
                                  <>
                                    <Button
                                      variant="warning"
                                      size="sm"
                                      className="me-2"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowUserSuspensionModal(true);
                                      }}
                                    >
                                      Suspend
                                    </Button>
                                    <Button
                                      variant="danger"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedUser(user);
                                        setShowUserRemovalModal(true);
                                      }}
                                    >
                                      Remove
                                    </Button>
                                  </>
                                )}
                                {user.isSuspended && (
                                  <Button
                                    variant="success"
                                    size="sm"
                                    onClick={() => {
                                      // Implement unsuspend functionality
                                      toast.info('Unsuspend functionality coming soon');
                                    }}
                                  >
                                    Unsuspend
                                  </Button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                      {allUsers.filter(user => user.role === 'user').length === 0 && (
                        <Alert variant="info">No regular users found</Alert>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
                
                <Col md={6}>
                  <Card className="mb-4">
                    <Card.Header>
                      <h5>👨‍💼 Admin Users</h5>
                    </Card.Header>
                    <Card.Body>
                      <Table responsive>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Status</th>
                            <th>Approved By</th>
                            <th>Approved Date</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {allUsers.filter(user => user.role === 'admin' || user.role === 'superadmin').map((user) => (
                            <tr key={user._id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>
                                {user.role === 'superadmin' ? (
                                  <Badge bg="danger">SUPER ADMIN</Badge>
                                ) : (
                                  getStatusBadge(user.adminStatus)
                                )}
                              </td>
                              <td>
                                {user.role === 'superadmin' ? 'System' : 
                                 user.adminApprovedBy?.name || 'N/A'}
                              </td>
                              <td>
                                {user.role === 'superadmin' ? 'N/A' : 
                                 user.adminApprovedAt ? formatDate(user.adminApprovedAt) : 'N/A'}
                              </td>
                              <td>
                                {user.role === 'admin' && user.adminStatus === 'approved' && (
                                  <>
                                    <Button
                                      variant="warning"
                                      size="sm"
                                      className="me-2"
                                      onClick={() => {
                                        setSelectedAdmin(user);
                                        setShowSuspensionModal(true);
                                      }}
                                    >
                                      Suspend
                                    </Button>
                                    <Button
                                      variant="danger"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedAdmin(user);
                                        setShowRemovalModal(true);
                                      }}
                                    >
                                      Remove
                                    </Button>
                                  </>
                                )}
                                {user.role === 'superadmin' && (
                                  <Badge bg="info">Protected</Badge>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </Table>
                      {allUsers.filter(user => user.role === 'admin' || user.role === 'superadmin').length === 0 && (
                        <Alert variant="info">No admin users found</Alert>
                      )}
                    </Card.Body>
                  </Card>
                </Col>
              </Row>
            </Tab>

            <Tab eventKey="tournament-oversight" title="🏆 Tournament Oversight">
              <Card>
                <Card.Header>
                  <h5>All Tournaments</h5>
                </Card.Header>
                <Card.Body>
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Tournament Name</th>
                        <th>Created By</th>
                        <th>Entry Fee</th>
                        <th>Prize Pool</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Approval</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tournamentRequests.map((tournament) => (
                        <tr key={tournament._id}>
                          <td>{tournament.name}</td>
                          <td>{tournament.createdBy?.name}</td>
                          <td>₹{tournament.entryFee}</td>
                          <td>₹{tournament.prizePool}</td>
                          <td>{formatDate(tournament.date)}</td>
                          <td>{getStatusBadge(tournament.status)}</td>
                          <td>{getStatusBadge(tournament.approvalStatus)}</td>
                          <td>
                            {tournament.approvalStatus === 'pending' && (
                              <>
                                <Button
                                  variant="success"
                                  size="sm"
                                  className="me-2"
                                  onClick={() => {
                                    setSelectedTournament(tournament);
                                    setShowTournamentApprovalModal(true);
                                  }}
                                >
                                  Approve
                                </Button>
                                <Button
                                  variant="danger"
                                  size="sm"
                                  onClick={() => {
                                    setSelectedTournament(tournament);
                                    setShowTournamentRejectionModal(true);
                                  }}
                                >
                                  Reject
                                </Button>
                              </>
                            )}
                            {tournament.approvalStatus === 'approved' && (
                              <Button
                                variant="info"
                                size="sm"
                                onClick={() => {
                                  // View tournament details
                                  toast.info('View tournament details functionality coming soon');
                                }}
                              >
                                View Details
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </Card.Body>
              </Card>
            </Tab>
          </Tabs>
        </Col>
      </Row>

      {/* Approval Modal */}
      <Modal show={showApprovalModal} onHide={() => setShowApprovalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Approve Admin</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to approve <strong>{selectedAdmin?.name}</strong> as an admin?</p>
          <p><strong>Email:</strong> {selectedAdmin?.email}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowApprovalModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleApproveAdmin}>
            Approve Admin
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Rejection Modal */}
      <Modal show={showRejectionModal} onHide={() => setShowRejectionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Admin Request</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Rejecting admin request for <strong>{selectedAdmin?.name}</strong></p>
          <Form.Group className="mb-3">
            <Form.Label>Rejection Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Please provide a reason for rejection..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRejectionModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRejectAdmin}>
            Reject Admin
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Suspension Modal */}
      <Modal show={showSuspensionModal} onHide={() => setShowSuspensionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Suspend Admin</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Suspending admin <strong>{selectedAdmin?.name}</strong></p>
          <Form.Group className="mb-3">
            <Form.Label>Suspension Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={suspensionReason}
              onChange={(e) => setSuspensionReason(e.target.value)}
              placeholder="Please provide a reason for suspension..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSuspensionModal(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={handleSuspendAdmin}>
            Suspend Admin
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Removal Modal */}
      <Modal show={showRemovalModal} onHide={() => setShowRemovalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Remove Admin</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Removing admin <strong>{selectedAdmin?.name}</strong></p>
          <p className="text-warning">
            <strong>Warning:</strong> This will permanently remove admin privileges and change the user back to a regular user.
          </p>
          <Form.Group className="mb-3">
            <Form.Label>Removal Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={removalReason}
              onChange={(e) => setRemovalReason(e.target.value)}
              placeholder="Please provide a reason for removal..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowRemovalModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRemoveAdmin}>
            Remove Admin
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Tournament Approval Modal */}
      <Modal show={showTournamentApprovalModal} onHide={() => setShowTournamentApprovalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Approve Tournament</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to approve the tournament <strong>"{selectedTournament?.name}"</strong>?</p>
          <p><strong>Created by:</strong> {selectedTournament?.createdBy?.name}</p>
          <p><strong>Entry Fee:</strong> ₹{selectedTournament?.entryFee}</p>
          <p><strong>Prize Pool:</strong> ₹{selectedTournament?.prizePool}</p>
          <p><strong>Date:</strong> {selectedTournament?.date ? formatDate(selectedTournament.date) : 'N/A'}</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTournamentApprovalModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleApproveTournament}>
            Approve Tournament
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Tournament Rejection Modal */}
      <Modal show={showTournamentRejectionModal} onHide={() => setShowTournamentRejectionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reject Tournament</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Rejecting tournament <strong>"{selectedTournament?.name}"</strong></p>
          <Form.Group className="mb-3">
            <Form.Label>Rejection Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={tournamentRejectionReason}
              onChange={(e) => setTournamentRejectionReason(e.target.value)}
              placeholder="Please provide a reason for rejection..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTournamentRejectionModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRejectTournament}>
            Reject Tournament
          </Button>
        </Modal.Footer>
      </Modal>

      {/* User Suspension Modal */}
      <Modal show={showUserSuspensionModal} onHide={() => setShowUserSuspensionModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Suspend User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Suspending user <strong>{selectedUser?.name}</strong></p>
          <Form.Group className="mb-3">
            <Form.Label>Suspension Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={userSuspensionReason}
              onChange={(e) => setUserSuspensionReason(e.target.value)}
              placeholder="Please provide a reason for suspension..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserSuspensionModal(false)}>
            Cancel
          </Button>
          <Button variant="warning" onClick={handleSuspendUser}>
            Suspend User
          </Button>
        </Modal.Footer>
      </Modal>

      {/* User Removal Modal */}
      <Modal show={showUserRemovalModal} onHide={() => setShowUserRemovalModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Remove User</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Removing user <strong>{selectedUser?.name}</strong></p>
          <p className="text-danger">
            <strong>Warning:</strong> This will permanently remove the user and all their data from the system.
          </p>
          <Form.Group className="mb-3">
            <Form.Label>Removal Reason *</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={userRemovalReason}
              onChange={(e) => setUserRemovalReason(e.target.value)}
              placeholder="Please provide a reason for removal..."
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowUserRemovalModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleRemoveUser}>
            Remove User
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default SuperAdminDashboard;
