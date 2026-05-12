const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { decrypt } = require('../utils/encryption');

/**
 * JWT authentication middleware.
 * Verifies token, loads user, decrypts S3 keys, attaches to req.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.userId).populate('policies');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or deactivated.',
      });
    }

    // Decrypt the user's Zata credentials for S3 operations
    const accessKey = decrypt(user.accessKeyEncrypted);
    const secretKey = decrypt(user.secretKeyEncrypted);

    // Attach to request
    req.user = {
      userId: user._id,
      username: user.username,
      role: user.role,
      policies: user.policies,
      parentAdmin: user.parentAdmin,
      accessKey,
      secretKey,
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired.' });
    }
    console.error('Auth middleware error:', error);
    return res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

/**
 * Admin-only middleware. Must be used AFTER authMiddleware.
 */
const adminOnly = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.',
    });
  }
  next();
};

module.exports = { authMiddleware, adminOnly };
