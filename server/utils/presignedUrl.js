const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { GetObjectCommand } = require('@aws-sdk/client-s3');
const { createS3Client } = require('../config/s3');

/**
 * Generate a pre-signed URL for secure, time-limited file download.
 * 
 * @param {string} accessKey - User's Zata access key
 * @param {string} secretKey - User's Zata secret key
 * @param {string} bucket - Bucket name
 * @param {string} key - Object key (file path)
 * @param {number} expiresIn - URL expiry in seconds (default 900 = 15 min)
 * @returns {Promise<string>} Pre-signed URL
 */
const generatePresignedUrl = async (accessKey, secretKey, bucket, key, expiresIn = 900) => {
  const s3 = createS3Client(accessKey, secretKey);

  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const url = await getSignedUrl(s3, command, { expiresIn });
  return url;
};

module.exports = { generatePresignedUrl };
