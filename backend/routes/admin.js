const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const { adminAuth, checkRole } = require('../middleware/adminAuth');

// ============================================
// ADMIN AUTH ROUTES
// ============================================

// @route   POST /api/admin/login
// @desc    Admin login
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Admin login attempt:', email);

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find admin by email
    const admin = await Admin.findOne({ email: email.toLowerCase() });
    if (!admin) {
      console.log('Admin not found:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      console.log('Invalid password for:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if account is active
    if (!admin.isActive) {
      return res.status(403).json({ message: 'Account is deactivated. Please contact super admin.' });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Generate JWT token
    const token = jwt.sign(
      { 
        adminId: admin._id, 
        role: admin.role,
        email: admin.email 
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log('Admin login successful:', email);

    res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive,
        lastLogin: admin.lastLogin,
        createdAt: admin.createdAt
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ 
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /api/admin/register
// @desc    Register new admin (Super Admin only)
// @access  Private (Super Admin)
router.post('/register', adminAuth, checkRole(['super_admin']), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists with this email' });
    }

    // Create new admin
    const admin = new Admin({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'admin',
      isActive: true
    });

    await admin.save();

    res.status(201).json({
      success: true,
      message: 'Admin created successfully',
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        isActive: admin.isActive
      }
    });
  } catch (error) {
    console.error('Register admin error:', error);
    res.status(500).json({ 
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/admin/me
// @desc    Get current admin profile
// @access  Private
router.get('/me', adminAuth, async (req, res) => {
  try {
    const admin = await Admin.findById(req.admin._id).select('-password');
    res.json({
      success: true,
      admin
    });
  } catch (error) {
    console.error('Get admin error:', error);
    res.status(500).json({ message: 'Error fetching admin profile' });
  }
});

// ============================================
// USER MANAGEMENT ROUTES
// ============================================

// @route   GET /api/admin/users
// @desc    Get all users with pagination and search
// @access  Private (Admin+)
router.get('/users', adminAuth, checkRole(['super_admin', 'admin']), async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const users = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    // Get vehicle count for each user
    const usersWithCounts = await Promise.all(users.map(async (user) => {
      const vehicleCount = await Vehicle.countDocuments({ userId: user._id });
      return {
        ...user.toObject(),
        vehicleCount
      };
    }));

    res.json({
      success: true,
      users: usersWithCounts,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

// @route   GET /api/admin/users/:id
// @desc    Get single user with their vehicles
// @access  Private (Admin+)
router.get('/users/:id', adminAuth, checkRole(['super_admin', 'admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const vehicles = await Vehicle.find({ userId: user._id });
    
    res.json({
      success: true,
      user,
      vehicles
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Error fetching user' });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user and their vehicles
// @access  Private (Admin+)
router.delete('/users/:id', adminAuth, checkRole(['super_admin', 'admin']), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete all vehicles by this user
    await Vehicle.deleteMany({ userId: user._id });
    
    // Delete user
    await user.deleteOne();

    res.json({ 
      success: true,
      message: 'User and their vehicles deleted successfully' 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Error deleting user' });
  }
});

// @route   PUT /api/admin/users/:id/status
// @desc    Activate/Deactivate user
// @access  Private (Admin+)
router.put('/users/:id/status', adminAuth, checkRole(['super_admin', 'admin']), async (req, res) => {
  try {
    const { isActive } = req.body;
    
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ message: 'isActive must be a boolean' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ 
      success: true,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user 
    });
  } catch (error) {
    console.error('Update user status error:', error);
    res.status(500).json({ message: 'Error updating user status' });
  }
});

// ============================================
// VEHICLE MANAGEMENT ROUTES
// ============================================

// @route   GET /api/admin/vehicles
// @desc    Get all vehicles with filters
// @access  Private (Admin+)
router.get('/vehicles', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const { 
      search, 
      type, 
      status,
      minPrice, 
      maxPrice,
      page = 1, 
      limit = 20 
    } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (search) {
      query.$text = { $search: search };
    }
    if (type) query.type = type;
    if (status) query.status = status;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseInt(minPrice);
      if (maxPrice) query.price.$lte = parseInt(maxPrice);
    }

    const vehicles = await Vehicle.find(query)
      .populate('userId', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Vehicle.countDocuments(query);

    res.json({
      success: true,
      vehicles,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get vehicles error:', error);
    res.status(500).json({ message: 'Error fetching vehicles' });
  }
});

// @route   PUT /api/admin/vehicles/:id
// @desc    Update any vehicle
// @access  Private (Admin+)
router.put('/vehicles/:id', adminAuth, checkRole(['super_admin', 'admin']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({ 
      success: true,
      message: 'Vehicle updated successfully', 
      vehicle 
    });
  } catch (error) {
    console.error('Update vehicle error:', error);
    res.status(500).json({ message: 'Error updating vehicle' });
  }
});

// @route   DELETE /api/admin/vehicles/:id
// @desc    Delete any vehicle
// @access  Private (Admin+)
router.delete('/vehicles/:id', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({ 
      success: true,
      message: 'Vehicle deleted successfully' 
    });
  } catch (error) {
    console.error('Delete vehicle error:', error);
    res.status(500).json({ message: 'Error deleting vehicle' });
  }
});

// ============================================
// VEHICLE VERIFICATION ROUTES
// ============================================

// @route   GET /api/admin/vehicles/pending
// @desc    Get all pending vehicles for verification
// @access  Private (Admin+)
router.get('/vehicles/pending', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const vehicles = await Vehicle.find({ status: 'pending' })
      .populate('userId', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Vehicle.countDocuments({ status: 'pending' });

    res.json({
      success: true,
      vehicles,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get pending vehicles error:', error);
    res.status(500).json({ message: 'Error fetching pending vehicles' });
  }
});

// @route   PUT /api/admin/vehicles/:id/verify
// @desc    Verify/Approve a vehicle
// @access  Private (Admin+)
router.put('/vehicles/:id/verify', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.status === 'approved') {
      return res.status(400).json({ message: 'Vehicle is already approved' });
    }

    vehicle.status = 'approved';
    vehicle.verifiedBy = req.admin._id;
    vehicle.verifiedAt = new Date();
    vehicle.rejectionReason = null;

    await vehicle.save();

    // Populate the verifiedBy field before sending response
    await vehicle.populate('verifiedBy', 'name email');

    res.json({
      success: true,
      message: 'Vehicle approved successfully',
      vehicle
    });
  } catch (error) {
    console.error('Verify vehicle error:', error);
    res.status(500).json({ message: 'Error verifying vehicle' });
  }
});

// @route   PUT /api/admin/vehicles/:id/reject
// @desc    Reject a vehicle with reason
// @access  Private (Admin+)
router.put('/vehicles/:id/reject', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const { reason } = req.body;
    
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ message: 'Please provide a rejection reason' });
    }

    const vehicle = await Vehicle.findById(req.params.id);
    
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.status === 'approved') {
      return res.status(400).json({ message: 'Vehicle is already approved' });
    }

    vehicle.status = 'rejected';
    vehicle.rejectionReason = reason.trim();
    vehicle.verifiedBy = req.admin._id;
    vehicle.verifiedAt = new Date();

    await vehicle.save();

    // Populate the verifiedBy field before sending response
    await vehicle.populate('verifiedBy', 'name email');

    res.json({
      success: true,
      message: 'Vehicle rejected successfully',
      vehicle
    });
  } catch (error) {
    console.error('Reject vehicle error:', error);
    res.status(500).json({ message: 'Error rejecting vehicle' });
  }
});

// @route   GET /api/admin/vehicles/rejected
// @desc    Get all rejected vehicles
// @access  Private (Admin+)
router.get('/vehicles/rejected', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const vehicles = await Vehicle.find({ status: 'rejected' })
      .populate('userId', 'name email')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ updatedAt: -1 });

    const total = await Vehicle.countDocuments({ status: 'rejected' });

    res.json({
      success: true,
      vehicles,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get rejected vehicles error:', error);
    res.status(500).json({ message: 'Error fetching rejected vehicles' });
  }
});

// @route   GET /api/admin/vehicles/:id/status
// @desc    Get vehicle status details
// @access  Private (Admin+)
router.get('/vehicles/:id/status', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('verifiedBy', 'name email');

    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    res.json({
      success: true,
      status: vehicle.status,
      rejectionReason: vehicle.rejectionReason,
      verifiedBy: vehicle.verifiedBy,
      verifiedAt: vehicle.verifiedAt,
      createdAt: vehicle.createdAt,
      vehicle
    });
  } catch (error) {
    console.error('Get vehicle status error:', error);
    res.status(500).json({ message: 'Error fetching vehicle status' });
  }
});

// ============================================
// DASHBOARD STATS
// ============================================

// @route   GET /api/admin/stats
// @desc    Get admin dashboard stats
// @access  Private (Admin+)
router.get('/stats', adminAuth, checkRole(['super_admin', 'admin', 'moderator']), async (req, res) => {
  try {
    const [totalUsers, totalVehicles, totalAdmins, pendingVehicles, recentVehicles, recentUsers] = await Promise.all([
      User.countDocuments(),
      Vehicle.countDocuments(),
      Admin.countDocuments(),
      Vehicle.countDocuments({ status: 'pending' }),
      Vehicle.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name email'),
      User.find().sort({ createdAt: -1 }).limit(5)
    ]);

    // Get vehicle counts by type
    const vehiclesByType = await Vehicle.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Get vehicle counts by status
    const vehiclesByStatus = await Vehicle.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Get monthly stats for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Vehicle.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalVehicles,
        totalAdmins,
        pendingVehicles,
        vehiclesByType,
        vehiclesByStatus,
        monthlyStats,
        recentVehicles,
        recentUsers
      }
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: 'Error fetching stats' });
  }
});

// ============================================
// HEALTH CHECK FOR ADMIN
// ============================================

// @route   GET /api/admin/health
// @desc    Admin API health check
// @access  Public
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Admin API is running',
    timestamp: new Date().toISOString()
  });
});

// ============================================
// EXPORT ROUTER
// ============================================

module.exports = router;