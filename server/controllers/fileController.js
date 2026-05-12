const {
  ListObjectsV2Command,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
} = require('@aws-sdk/client-s3');
const { createS3Client } = require('../config/s3');
const { generatePresignedUrl } = require('../utils/presignedUrl');
const ActivityLog = require('../models/ActivityLog');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Multer config for temp file storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
});

/**
 * GET /api/files/:bucket
 * List files/folders in a bucket with prefix support for navigation.
 */
const listFiles = async (req, res) => {
  try {
    const { bucket } = req.params;
    const prefix = req.query.prefix || '';
    const continuationToken = req.query.token || undefined;

    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);
    const response = await s3.send(new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: prefix,
      Delimiter: '/',
      MaxKeys: 100,
      ContinuationToken: continuationToken,
    }));

    // Folders (common prefixes)
    const folders = (response.CommonPrefixes || []).map(cp => ({
      name: cp.Prefix.replace(prefix, '').replace(/\/$/, ''),
      key: cp.Prefix,
      type: 'folder',
    }));

    // Files (objects, exclude the prefix itself if it's a folder marker)
    const files = (response.Contents || [])
      .filter(obj => obj.Key !== prefix)
      .map(obj => ({
        name: obj.Key.replace(prefix, ''),
        key: obj.Key,
        size: obj.Size,
        lastModified: obj.LastModified,
        type: 'file',
        etag: obj.ETag,
      }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'LIST_FILES',
      resource: `${bucket}/${prefix}`,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      bucket,
      prefix,
      folders,
      files,
      isTruncated: response.IsTruncated,
      nextToken: response.NextContinuationToken,
    });
  } catch (error) {
    console.error('List files error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to list files.',
      error: error.message,
    });
  }
};

/**
 * POST /api/files/:bucket/upload
 * Upload a file to the bucket. Supports prefix (folder path) via query param.
 */
const uploadFile = async (req, res) => {
  try {
    const { bucket } = req.params;
    const prefix = req.query.prefix || '';

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file provided.',
      });
    }

    const key = prefix + req.file.originalname;
    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'UPLOAD',
      resource: `${bucket}/${key}`,
      details: { size: req.file.size, mimetype: req.file.mimetype },
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully.',
      file: {
        key,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload file.',
      error: error.message,
    });
  }
};

/**
 * GET /api/files/:bucket/download
 * Generate a pre-signed download URL.
 */
const downloadFile = async (req, res) => {
  try {
    const { bucket } = req.params;
    const key = req.query.key;

    if (!key) {
      return res.status(400).json({
        success: false,
        message: 'File key is required.',
      });
    }

    const url = await generatePresignedUrl(
      req.user.accessKey,
      req.user.secretKey,
      bucket,
      key
    );

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'DOWNLOAD',
      resource: `${bucket}/${key}`,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      url,
      expiresIn: 900, // 15 minutes
    });
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate download URL.',
      error: error.message,
    });
  }
};

/**
 * DELETE /api/files/:bucket
 * Delete a file from the bucket.
 */
const deleteFile = async (req, res) => {
  try {
    const { bucket } = req.params;
    const key = req.query.key;

    if (!key) {
      return res.status(400).json({
        success: false,
        message: 'File key is required.',
      });
    }

    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);
    await s3.send(new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'DELETE_FILE',
      resource: `${bucket}/${key}`,
      ipAddress: req.ip,
    });

    res.json({
      success: true,
      message: 'File deleted successfully.',
    });
  } catch (error) {
    console.error('Delete file error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete file.',
      error: error.message,
    });
  }
};

/**
 * POST /api/files/:bucket/folder
 * Create a folder (zero-byte object with trailing /).
 */
const createFolder = async (req, res) => {
  try {
    const { bucket } = req.params;
    const { folderName } = req.body;
    const prefix = req.query.prefix || '';

    if (!folderName) {
      return res.status(400).json({
        success: false,
        message: 'Folder name is required.',
      });
    }

    const key = prefix + folderName + '/';
    const s3 = createS3Client(req.user.accessKey, req.user.secretKey);

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: '',
    }));

    await ActivityLog.create({
      userId: req.user.userId,
      action: 'CREATE_FOLDER',
      resource: `${bucket}/${key}`,
      ipAddress: req.ip,
    });

    res.status(201).json({
      success: true,
      message: 'Folder created successfully.',
      folder: { key },
    });
  } catch (error) {
    console.error('Create folder error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create folder.',
      error: error.message,
    });
  }
};

module.exports = {
  listFiles,
  uploadFile,
  downloadFile,
  deleteFile,
  createFolder,
  upload, // multer middleware
};
