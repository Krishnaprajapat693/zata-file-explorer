const mongoose = require('mongoose');

const statementSchema = new mongoose.Schema({
  effect: {
    type: String,
    enum: ['Allow', 'Deny'],
    required: true,
  },
  actions: [{
    type: String,
    required: true,
  }],
  resources: [{
    type: String,
    required: true,
  }],
}, { _id: false });

const policySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    default: '',
  },
  statements: [statementSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  isDefault: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Policy', policySchema);
