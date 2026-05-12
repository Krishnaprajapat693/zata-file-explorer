const jwt = require('jsonwebtoken');
const { ListBucketsCommand } = require('@aws-sdk/client-s3');
const { createS3Client } = require('../config/s3');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { encrypt } = require('../utils/encryption');
const { getEffectivePermissions } = require('../utils/policyEngine');

/**
 * POST /api/auth/verify
 * Verify user's Zata credentials by performing a handshake (ListBuckets).
 * If valid, encrypt & store keys, issue JWT.
 */
const verifyCredentials = async (req, res) => {
  try {
    const { accessKey, secretKey, username } = req.body;

    if (!accessKey || !secretKey) {
      return res.status(400).json({
        success: false,
        message: 'Access Key and Secret Key are required.',
      });
    }

    // Handshake: Try to list buckets with user's credentials
    const s3 = createS3Client(accessKey, secretKey);
    try {
      await s3.send(new ListBucketsCommand({}));
    } catch (s3Error) {
      console.error('Zata handshake failed:', s3Error.message);
      return res.status(401).json({
        success: false,
        message: 'Invalid Zata credentials. Access denied.',
      });
    }

    // Keys are valid — encrypt and store/update user
    const encryptedAccessKey = encrypt(accessKey);
    const encryptedSecretKey = encrypt(secretKey);

    // Check if user already exists (by matching decrypted access key)
    let user = await User.findOne({ accessKeyEncrypted: encryptedAccessKey });

    if (!user) {
      // Create new admin user
      user = await User.create({
        username: username || `user_${accessKey.substring(0, 8)}`,
        accessKeyEncrypted: encryptedAccessKey,
        secretKeyEncrypted: encryptedSecretKey,
        role: 'admin',
        lastLogin: new Date(),
      });
    } else {
      // Update existing user's last login and potentially new secret key
      user.secretKeyEncrypted = encryptedSecretKey;
      user.lastLogin = new Date();
      await user.save();
    }

    // Sign JWT
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // Log activity
    await ActivityLog.create({
      userId: user._id,
      action: 'LOGIN',
      resource: 'auth',
      ipAddress: req.ip,
      success: true,
    });

    res.json({
      success: true,
      message: 'Authentication successful.',
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Auth verify error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed. Please try again.',
    });
  }
};

/**
 * GET /api/auth/me
 * Get current user's profile and effective permissions.
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).populate('policies');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const permissions = getEffectivePermissions(user.policies || []);

    res.json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
      },
      permissions: user.role === 'admin'
        ? { allowed: ['s3:*'], denied: [] }
        : permissions,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to get profile.' });
  }
};

module.exports = { verifyCredentials, getProfile };
