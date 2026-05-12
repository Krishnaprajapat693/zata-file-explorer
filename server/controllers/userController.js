const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { encrypt } = require('../utils/encryption');
const { ListBucketsCommand } = require('@aws-sdk/client-s3');
const { createS3Client } = require('../config/s3');

const listUsers = async (req, res) => {
  try {
    const users = await User.find({ parentAdmin: req.user.userId })
      .populate('policies', 'name description')
      .select('-accessKeyEncrypted -secretKeyEncrypted')
      .sort({ createdAt: -1 });
    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to list users.' });
  }
};

const createUser = async (req, res) => {
  try {
    const { username, accessKey, secretKey, policyIds } = req.body;
    if (!username || !accessKey || !secretKey) {
      return res.status(400).json({ success: false, message: 'Username, Access Key, and Secret Key are required.' });
    }
    const s3 = createS3Client(accessKey, secretKey);
    try { await s3.send(new ListBucketsCommand({})); }
    catch { return res.status(400).json({ success: false, message: 'Invalid Zata credentials for sub-user.' }); }

    const user = await User.create({
      username, accessKeyEncrypted: encrypt(accessKey), secretKeyEncrypted: encrypt(secretKey),
      role: 'subuser', policies: policyIds || [], parentAdmin: req.user.userId,
    });
    await ActivityLog.create({ userId: req.user.userId, action: 'CREATE_USER', resource: user._id.toString(), ipAddress: req.ip });
    res.status(201).json({ success: true, message: 'Sub-user created.', user: { id: user._id, username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create user.' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, policyIds, isActive } = req.body;
    const user = await User.findOne({ _id: id, parentAdmin: req.user.userId });
    if (!user) return res.status(404).json({ success: false, message: 'Sub-user not found.' });
    if (username) user.username = username;
    if (policyIds !== undefined) user.policies = policyIds;
    if (isActive !== undefined) user.isActive = isActive;
    await user.save();
    await ActivityLog.create({ userId: req.user.userId, action: 'UPDATE_USER', resource: id, ipAddress: req.ip });
    res.json({ success: true, message: 'Sub-user updated.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user.' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findOneAndDelete({ _id: id, parentAdmin: req.user.userId });
    if (!user) return res.status(404).json({ success: false, message: 'Sub-user not found.' });
    await ActivityLog.create({ userId: req.user.userId, action: 'DELETE_USER', resource: id, ipAddress: req.ip });
    res.json({ success: true, message: 'Sub-user deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user.' });
  }
};

module.exports = { listUsers, createUser, updateUser, deleteUser };
