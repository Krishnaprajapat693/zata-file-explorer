const { S3Client } = require('@aws-sdk/client-s3');

/**
 * Creates an S3Client configured for Zata using user-provided credentials.
 * No credentials are stored in .env — each user has their own keys.
 */
const createS3Client = (accessKey, secretKey) => {
  return new S3Client({
    endpoint: process.env.ZATA_ENDPOINT,
    region: process.env.ZATA_REGION || 'us-east-1',
    credentials: {
      accessKeyId: accessKey,
      secretAccessKey: secretKey,
    },
    forcePathStyle: true,
  });
};

module.exports = { createS3Client };
