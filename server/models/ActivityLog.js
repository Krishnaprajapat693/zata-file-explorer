const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: ['LOGIN', 'LOGOUT', 'LIST_BUCKETS', 'CREATE_BUCKET', 'DELETE_BUCKET',
           'LIST_FILES', 'UPLOAD', 'DOWNLOAD', 'DELETE_FILE', 'CREATE_FOLDER',
           'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
           'CREATE_POLICY', 'UPDATE_POLICY', 'DELETE_POLICY'],
  },
  resource: {
    type: String,
    default: '',
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  ipAddress: {
    type: String,
    default: '',
  },
  success: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// TTL index - auto-delete logs older than 90 days
activityLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });
activityLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);
