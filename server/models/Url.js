const mongoose = require('mongoose');

const UrlSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  originalUrl: {
    type: String,
    required: true
  },
  shortCode: {
    type: String,
    required: true,
    unique: true
  },
  customAlias: {
    type: String,
    unique: true,
    sparse: true
  },
  expiryDate: {
    type: Date
  },
  password: {
    type: String
  },
  isOneTime: {
    type: Boolean,
    default: false
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  linkStatus: {
    type: String,
    enum: ['active', 'dead', 'slow'],
    default: 'active'
  },
  lastChecked: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  totalClicks: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Url', UrlSchema);
