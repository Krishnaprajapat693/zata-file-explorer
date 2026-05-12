const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
  },
  accessKeyEncrypted: {
    type: String,
    required: true,
  },
  secretKeyEncrypted: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'subuser'],
    default: 'admin',
  },
  policies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Policy',
  }],
  parentAdmin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Index on accessKey for faster lookups
userSchema.index({ accessKeyEncrypted: 1 });

module.exports = mongoose.model('User', userSchema);
