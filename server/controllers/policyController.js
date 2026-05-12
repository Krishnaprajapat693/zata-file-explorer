const Policy = require('../models/Policy');
const ActivityLog = require('../models/ActivityLog');

const DEFAULT_POLICIES = [
  {
    name: 'FullAccess', description: 'Full access to all S3 operations', isDefault: true,
    statements: [{ effect: 'Allow', actions: ['s3:*'], resources: ['*'] }],
  },
  {
    name: 'ReadOnly', description: 'Read-only access to all buckets and files', isDefault: true,
    statements: [{ effect: 'Allow', actions: ['s3:GetObject', 's3:ListBucket', 's3:ListAllMyBuckets'], resources: ['*'] }],
  },
  {
    name: 'UploadOnly', description: 'Can list and upload files, but cannot delete', isDefault: true,
    statements: [{ effect: 'Allow', actions: ['s3:GetObject', 's3:PutObject', 's3:ListBucket', 's3:ListAllMyBuckets'], resources: ['*'] }],
  },
];

const seedDefaultPolicies = async () => {
  for (const p of DEFAULT_POLICIES) {
    await Policy.findOneAndUpdate({ name: p.name, isDefault: true }, p, { upsert: true, new: true });
  }
  console.log('Default policies seeded.');
};

const listPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().sort({ isDefault: -1, createdAt: -1 });
    res.json({ success: true, policies });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to list policies.' });
  }
};

const createPolicy = async (req, res) => {
  try {
    const { name, description, statements } = req.body;
    if (!name || !statements || !statements.length) {
      return res.status(400).json({ success: false, message: 'Name and statements are required.' });
    }
    const policy = await Policy.create({ name, description, statements, createdBy: req.user.userId });
    await ActivityLog.create({ userId: req.user.userId, action: 'CREATE_POLICY', resource: policy._id.toString(), ipAddress: req.ip });
    res.status(201).json({ success: true, message: 'Policy created.', policy });
  } catch (error) {
    if (error.code === 11000) return res.status(400).json({ success: false, message: 'Policy name already exists.' });
    res.status(500).json({ success: false, message: 'Failed to create policy.' });
  }
};

const updatePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const policy = await Policy.findById(id);
    if (!policy) return res.status(404).json({ success: false, message: 'Policy not found.' });
    if (policy.isDefault) return res.status(400).json({ success: false, message: 'Cannot edit default policies.' });
    const { name, description, statements } = req.body;
    if (name) policy.name = name;
    if (description !== undefined) policy.description = description;
    if (statements) policy.statements = statements;
    await policy.save();
    await ActivityLog.create({ userId: req.user.userId, action: 'UPDATE_POLICY', resource: id, ipAddress: req.ip });
    res.json({ success: true, message: 'Policy updated.', policy });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update policy.' });
  }
};

const deletePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const policy = await Policy.findById(id);
    if (!policy) return res.status(404).json({ success: false, message: 'Policy not found.' });
    if (policy.isDefault) return res.status(400).json({ success: false, message: 'Cannot delete default policies.' });
    await Policy.findByIdAndDelete(id);
    await ActivityLog.create({ userId: req.user.userId, action: 'DELETE_POLICY', resource: id, ipAddress: req.ip });
    res.json({ success: true, message: 'Policy deleted.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete policy.' });
  }
};

module.exports = { listPolicies, createPolicy, updatePolicy, deletePolicy, seedDefaultPolicies };
