const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes middleware
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ 
      msg: 'No token, authorization denied',
      success: false
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ 
        msg: 'User not found',
        success: false
      });
    }

    // Check if user is active
    if (req.user.isActive === false) {
      return res.status(401).json({
        msg: 'Account is deactivated',
        success: false
      });
    }

    next();
  } catch (error) {
    console.error('Auth error:', error);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        msg: 'Token expired. Please login again.',
        success: false
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        msg: 'Invalid token',
        success: false
      });
    }
    
    return res.status(401).json({ 
      msg: 'Authentication failed',
      success: false
    });
  }
};

// Admin middleware (for both admin and superadmin)
const adminMiddleware = async (req, res, next) => {
  if (!req.user || (req.user.role !== 'admin' && req.user.role !== 'superadmin')) {
    return res.status(403).json({ 
      msg: 'Access Denied. Admin privileges required.',
      success: false
    });
  }
  next();
};

// Superadmin only middleware
const superadminMiddleware = async (req, res, next) => {
  if (!req.user || req.user.role !== 'superadmin') {
    return res.status(403).json({ 
      msg: 'Access Denied. Superadmin privileges required.',
      success: false
    });
  }
  next();
};

// Role-based middleware (flexible for any roles)
const roleMiddleware = (allowedRoles = []) => {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        msg: 'User not authenticated',
        success: false
      });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      const rolesString = allowedRoles.join(', ');
      return res.status(403).json({ 
        msg: `Access Denied. Required role(s): ${rolesString}`,
        success: false
      });
    }
    
    next();
  };
};

module.exports = { 
  protect, 
  adminMiddleware, 
  superadminMiddleware,
  roleMiddleware 
};