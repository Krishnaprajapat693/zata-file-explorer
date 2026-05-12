const {
  ListBucketsCommand,
  CreateBucketCommand,
  DeleteBucketCommand,
} = require('@aws-sdk/client-s3');
const { createS3Client } = require('../config/s3');
const ActivityLog = require('../models/ActivityLog');

/**
 * GET /api/buckets
 * List all buckets accessible by the user's Zata credentials.
 */
const listBuckets = async (req, res) => {
  try {
    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);
    const response = await s3.send(new ListBucketsCommand({}));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'LIST_BUCKETS',
      resource: 'all',
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      buckets: (response.Buckets || []).map(b => ({
        name: b.Name,
        creationDate: b.CreationDate,
      })),
      owner: response.Owner,
    });
  } catch (error) {
    console.error('List buckets error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list buckets.',
      error: error.message,
    });
  }
};

/**
 * POST /api/buckets
 * Create a new bucket.
 */
const createBucket = async (req, res) => {
  try {
    const { bucketName } = req.body;
    if (!bucketName) {
      return res.status(400).json({
        success: false,
        message: 'Bucket name is required.',
      });
    }

    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);
    await s3.send(new CreateBucketCommand({ Bucket: bucketName }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'CREATE_BUCKET',
      resource: bucketName,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: `Bucket "${bucketName}" created successfully.`,
    });
  } catch (error) {
    console.error('Create bucket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create bucket.',
      error: error.message,
    });
  }
};

/**
 * DELETE /api/buckets/:name
 * Delete a bucket.
 */
const deleteBucket = async (req, res) => {
  try {
    const { name } = req.params;
    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);
    await s3.send(new DeleteBucketCommand({ Bucket: name }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'DELETE_BUCKET',
      resource: name,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: `Bucket "${name}" deleted successfully.`,
    });
  } catch (error) {
    console.error('Delete bucket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete bucket.',
      error: error.message,
    });
  }
};

module.exports = { listBuckets, createBucket, deleteBucket };
