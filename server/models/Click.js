const mongoose = require('mongoose');

const ClickSchema = new mongoose.Schema({
  urlId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Url',
    required: true
  },
  visitedAt: {
    type: Date,
    default: Date.now
  },
  userAgent: {
    type: String
  },
  referrer: {
    type: String
  },
  browser: {
    type: String
  },
  device: {
    type: String
  },
  country: {
    type: String
  }
});

module.exports = mongoose.model('Click', ClickSchema);
