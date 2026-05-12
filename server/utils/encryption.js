const crypto = require('crypto');

const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

// Ensure we always have exactly a 32-byte key for AES-256
const getKey = () => crypto.createHash('sha256').update(String(process.env.ENCRYPTION_KEY)).digest();

/**
 * Encrypt a string using AES-256-CBC.
 * Returns "iv:encrypted" hex string.
 */
const encrypt = (text) => {
  const key = getKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
};

/**
 * Decrypt an "iv:encrypted" hex string using AES-256-CBC.
 */
const decrypt = (encryptedText) => {
  const key = getKey();
  const [ivHex, encrypted] = encryptedText.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

module.exports = { encrypt, decrypt };
