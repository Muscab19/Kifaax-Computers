const express = require('express');
const User = require('../models/User');
const { protect, superadminMiddleware } = require('../middlewares/authmiddleware');
const router = express.Router();

// Get all users (superadmin only)
router.get('/users', protect, superadminMiddleware, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      users,
      count: users.length
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      msg: 'Server error while fetching users'
    });
  }
});

// Update user role (superadmin only)
router.put('/users/:id/role', protect, superadminMiddleware, async (req, res) => {
  const { role } = req.body;
  const { id } = req.params;

  // Validate role
  const validRoles = ['superadmin', 'admin', 'user'];
  if (!validRoles.includes(role)) {
    return res.status(400).json({
      success: false,
      msg: 'Invalid role. Must be one of: superadmin, admin, user'
    });
  }

  try {
    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        msg: 'User not found'
      });
    }

    // Prevent superadmin from changing their own role (optional safety)
    if (req.user.id === id && role !== 'superadmin') {
      return res.status(400).json({
        success: false,
        msg: 'You cannot change your own superadmin role'
      });
    }

    // Update role
    user.role = role;
    await user.save();

    res.json({
      success: true,
      msg: `User role updated to ${role} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error updating user role:', error);
    res.status(500).json({
      success: false,
      msg: 'Server error while updating user role'
    });
  }
});

// Delete user (superadmin only)
router.delete('/users/:id', protect, superadminMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    // Check if user exists
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        msg: 'User not found'
      });
    }

    // Prevent superadmin from deleting themselves
    if (req.user.id === id) {
      return res.status(400).json({
        success: false,
        msg: 'You cannot delete your own account'
      });
    }

    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      msg: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      msg: 'Server error while deleting user'
    });
  }
});

// Update user status (activate/deactivate)
router.put('/users/:id/status', protect, superadminMiddleware, async (req, res) => {
  const { isActive } = req.body;
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        msg: 'User not found'
      });
    }

    // Prevent superadmin from deactivating themselves
    if (req.user.id === id && !isActive) {
      return res.status(400).json({
        success: false,
        msg: 'You cannot deactivate your own account'
      });
    }

    user.isActive = isActive;
    await user.save();

    res.json({
      success: true,
      msg: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive
      }
    });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({
      success: false,
      msg: 'Server error while updating user status'
    });
  }
});

// Add isActive field to schema if not exists
// You'll need to add this to your User model:
// isActive: { type: Boolean, default: true }

module.exports = router;