const express = require('express');
const router = express.Router();
const { auth, superAdminAuth } = require('../middleware/auth');
const User = require('../models/User');
const Tournament = require('../models/Tournament');

// Get all admin requests (super admin only)
router.get('/admin-requests', superAdminAuth, async (req, res) => {
  try {
    const adminRequests = await User.find({ 
      role: 'admin',
      adminStatus: 'pending' 
    }).select('-password');

    res.json({ adminRequests });
  } catch (error) {
    console.error('Get admin requests error:', error);
    res.status(500).json({ message: 'Failed to fetch admin requests' });
  }
});

// Get all admins (super admin only)
router.get('/admins', superAdminAuth, async (req, res) => {
  try {
    const admins = await User.find({ 
      role: 'admin' 
    }).select('-password').populate('adminApprovedBy', 'name email');

    res.json({ admins });
  } catch (error) {
    console.error('Get admins error:', error);
    res.status(500).json({ message: 'Failed to fetch admins' });
  }
});

// Approve admin request (super admin only)
router.post('/approve-admin/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { rejectionReason } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'admin') {
      return res.status(400).json({ message: 'User is not an admin' });
    }

    user.adminStatus = 'approved';
    user.adminApprovedBy = req.user._id;
    user.adminApprovedAt = new Date();
    
    if (rejectionReason) {
      user.adminRejectionReason = rejectionReason;
    }

    await user.save();

    res.json({ 
      message: 'Admin approved successfully',
      admin: {
        _id: user._id,
        name: user.name,
        email: user.email,
        adminStatus: user.adminStatus,
        adminApprovedAt: user.adminApprovedAt
      }
    });
  } catch (error) {
    console.error('Approve admin error:', error);
    res.status(500).json({ message: 'Failed to approve admin' });
  }
});

// Reject admin request (super admin only)
router.post('/reject-admin/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'admin') {
      return res.status(400).json({ message: 'User is not an admin' });
    }

    user.adminStatus = 'rejected';
    user.adminRejectionReason = rejectionReason;
    user.adminApprovedBy = req.user._id;
    user.adminApprovedAt = new Date();

    await user.save();

    res.json({ 
      message: 'Admin rejected successfully',
      admin: {
        _id: user._id,
        name: user.name,
        email: user.email,
        adminStatus: user.adminStatus,
        adminRejectionReason: user.adminRejectionReason
      }
    });
  } catch (error) {
    console.error('Reject admin error:', error);
    res.status(500).json({ message: 'Failed to reject admin' });
  }
});

// Suspend admin (super admin only)
router.post('/suspend-admin/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { suspensionReason } = req.body;

    if (!suspensionReason) {
      return res.status(400).json({ message: 'Suspension reason is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'admin') {
      return res.status(400).json({ message: 'User is not an admin' });
    }

    user.adminStatus = 'suspended';
    user.adminRejectionReason = suspensionReason;
    user.adminApprovedBy = req.user._id;
    user.adminApprovedAt = new Date();

    await user.save();

    res.json({ 
      message: 'Admin suspended successfully',
      admin: {
        _id: user._id,
        name: user.name,
        email: user.email,
        adminStatus: user.adminStatus,
        adminRejectionReason: user.adminRejectionReason
      }
    });
  } catch (error) {
    console.error('Suspend admin error:', error);
    res.status(500).json({ message: 'Failed to suspend admin' });
  }
});

// Remove admin (super admin only)
router.post('/remove-admin/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { removalReason } = req.body;

    if (!removalReason) {
      return res.status(400).json({ message: 'Removal reason is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role !== 'admin') {
      return res.status(400).json({ message: 'User is not an admin' });
    }

    // Change role back to user and reset admin fields
    user.role = 'user';
    user.adminStatus = 'pending';
    user.adminRejectionReason = removalReason;
    user.adminApprovedBy = req.user._id;
    user.adminApprovedAt = new Date();

    await user.save();

    res.json({ 
      message: 'Admin removed successfully',
      admin: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        adminStatus: user.adminStatus,
        adminRejectionReason: user.adminRejectionReason
      }
    });
  } catch (error) {
    console.error('Remove admin error:', error);
    res.status(500).json({ message: 'Failed to remove admin' });
  }
});

// Get platform statistics (super admin only)
router.get('/platform-stats', superAdminAuth, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalAdmins = await User.countDocuments({ role: 'admin' });
    const pendingAdmins = await User.countDocuments({ role: 'admin', adminStatus: 'pending' });
    const approvedAdmins = await User.countDocuments({ role: 'admin', adminStatus: 'approved' });
    const suspendedAdmins = await User.countDocuments({ role: 'admin', adminStatus: 'suspended' });
    
    const totalTournaments = await Tournament.countDocuments();
    const activeTournaments = await Tournament.countDocuments({ status: 'active' });
    const completedTournaments = await Tournament.countDocuments({ status: 'completed' });

    res.json({
      users: {
        total: totalUsers,
        admins: totalAdmins,
        pendingAdmins,
        approvedAdmins,
        suspendedAdmins
      },
      tournaments: {
        total: totalTournaments,
        active: activeTournaments,
        completed: completedTournaments
      }
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({ message: 'Failed to fetch platform statistics' });
  }
});

// Get admin activity (super admin only)
router.get('/admin-activity/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;

    const tournaments = await Tournament.find({ createdBy: userId })
      .select('name status entryFee prizePool createdAt')
      .sort({ createdAt: -1 });

    res.json({ 
      admin: await User.findById(userId).select('name email adminStatus adminApprovedAt'),
      tournaments 
    });
  } catch (error) {
    console.error('Get admin activity error:', error);
    res.status(500).json({ message: 'Failed to fetch admin activity' });
  }
});

// Get pending tournament approvals (super admin only)
router.get('/tournament-requests', superAdminAuth, async (req, res) => {
  try {
    const tournaments = await Tournament.find({})
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ tournaments });
  } catch (error) {
    console.error('Get tournament requests error:', error);
    res.status(500).json({ message: 'Failed to fetch tournament requests' });
  }
});

// Approve tournament (super admin only)
router.post('/approve-tournament/:tournamentId', superAdminAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    tournament.approvalStatus = 'approved';
    tournament.status = 'upcoming';
    tournament.approvedBy = req.user._id;
    tournament.approvedAt = new Date();

    await tournament.save();

    res.json({ 
      message: 'Tournament approved successfully',
      tournament: {
        _id: tournament._id,
        name: tournament.name,
        approvalStatus: tournament.approvalStatus,
        status: tournament.status,
        approvedAt: tournament.approvedAt
      }
    });
  } catch (error) {
    console.error('Approve tournament error:', error);
    res.status(500).json({ message: 'Failed to approve tournament' });
  }
});

// Reject tournament (super admin only)
router.post('/reject-tournament/:tournamentId', superAdminAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) {
      return res.status(404).json({ message: 'Tournament not found' });
    }

    tournament.approvalStatus = 'rejected';
    tournament.status = 'cancelled';
    tournament.rejectionReason = rejectionReason;
    tournament.approvedBy = req.user._id;
    tournament.approvedAt = new Date();

    await tournament.save();

    res.json({ 
      message: 'Tournament rejected successfully',
      tournament: {
        _id: tournament._id,
        name: tournament.name,
        approvalStatus: tournament.approvalStatus,
        status: tournament.status,
        rejectionReason: tournament.rejectionReason
      }
    });
  } catch (error) {
    console.error('Reject tournament error:', error);
    res.status(500).json({ message: 'Failed to reject tournament' });
  }
});

// Get all users (super admin only)
router.get('/all-users', superAdminAuth, async (req, res) => {
  try {
    const users = await User.find({})
      .select('-password')
      .sort({ createdAt: -1 });

    res.json({ users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Suspend user (super admin only)
router.post('/suspend-user/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { suspensionReason } = req.body;

    if (!suspensionReason) {
      return res.status(400).json({ message: 'Suspension reason is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'superadmin') {
      return res.status(400).json({ message: 'Cannot suspend super admin' });
    }

    user.isSuspended = true;
    user.suspensionReason = suspensionReason;
    user.suspendedBy = req.user._id;
    user.suspendedAt = new Date();

    await user.save();

    res.json({ 
      message: 'User suspended successfully',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isSuspended: user.isSuspended,
        suspensionReason: user.suspensionReason
      }
    });
  } catch (error) {
    console.error('Suspend user error:', error);
    res.status(500).json({ message: 'Failed to suspend user' });
  }
});

// Remove user (super admin only)
router.post('/remove-user/:userId', superAdminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { removalReason } = req.body;

    if (!removalReason) {
      return res.status(400).json({ message: 'Removal reason is required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'superadmin') {
      return res.status(400).json({ message: 'Cannot remove super admin' });
    }

    // Store removal info before deleting
    const removedUser = {
      name: user.name,
      email: user.email,
      role: user.role,
      removedBy: req.user._id,
      removedAt: new Date(),
      removalReason
    };

    await User.findByIdAndDelete(userId);

    res.json({ 
      message: 'User removed successfully',
      removedUser
    });
  } catch (error) {
    console.error('Remove user error:', error);
    res.status(500).json({ message: 'Failed to remove user' });
  }
});

module.exports = router;
