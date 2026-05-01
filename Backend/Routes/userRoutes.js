const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect, adminMiddleware } = require('../middlewares/authmiddleware'); 
const router = express.Router();

// Register user
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ 
        msg: 'User already exists', 
        success: false 
      });
    }

    user = new User({ name, email, password });
    await user.save();
    
    res.status(201).json({ 
      msg: 'User registered successfully', 
      success: true 
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ 
      msg: 'Server error', 
      success: false 
    });
  }
});

// Login user
router.post('/signin', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        msg: 'Email and password are required', 
        success: false 
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ 
        msg: 'Invalid credentials', 
        success: false 
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        msg: 'Invalid credentials', 
        success: false 
      });
    }

    // Generate token
    const token = jwt.sign(
      { 
        id: user._id, 
        role: user.role,
        email: user.email 
      }, 
      process.env.JWT_SECRET, 
      { expiresIn: '7d' } // Increased from 1h to 7d for better UX
    );

    // Log successful login
    console.log(`User logged in: ${user.email}, Role: ${user.role}`);

    // Send success response with proper status
    res.status(200).json({ 
      token, 
      name: user.name, 
      role: user.role,
      id: user._id,
      success: true,
      msg: 'Login successful'
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      msg: 'Server error. Please try again.', 
      success: false 
    });
  }
});

// Admin dashboard route
router.get('/admin/dashboard', protect, adminMiddleware, (req, res) => {
  res.json({ 
    msg: 'Welcome to the admin dashboard!',
    success: true 
  });
});

// Get current user info
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      msg: 'Server error', 
      success: false 
    });
  }
});

module.exports = router;