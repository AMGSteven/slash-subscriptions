const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT secret from environment or default for development
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
function generateToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Verify JWT token
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}

// Middleware to authenticate requests
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      error: 'Access token required',
      message: 'Please provide a valid authentication token'
    });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ 
      error: 'Invalid or expired token',
      message: 'Please log in again'
    });
  }

  console.log('🔍 Auth Debug - Decoded JWT:', { userId: decoded.userId, type: typeof decoded.userId });

  // Get user from database
  const user = User.findById(decoded.userId);
  console.log('🔍 Auth Debug - User lookup result:', user ? { id: user.id, email: user.email } : 'null');
  
  if (!user) {
    console.error('❌ User not found in database for ID:', decoded.userId);
    return res.status(404).json({ 
      error: 'User not found',
      message: 'The authenticated user no longer exists'
    });
  }

  req.user = user;
  console.log('✅ Auth Success - User set on request:', { id: req.user.id, email: req.user.email });
  next();
}

// Optional authentication middleware (doesn't fail if no token)
function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    const decoded = verifyToken(token);
    if (decoded) {
      const user = User.findById(decoded.userId);
      if (user) {
        req.user = user;
      }
    }
  }

  next();
}

module.exports = {
  generateToken,
  verifyToken,
  authenticateToken,
  optionalAuth
};
