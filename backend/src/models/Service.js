const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  prefix: {
    type: String,
    default: 'A',
    uppercase: true,
  },
  location: {
    type: String,
    default: 'Main Campus',
  },
  operatingHours: {
    type: String,
    default: '09:00 AM - 05:00 PM',
  },
  averageServiceTime: {
    type: Number,
    default: 3, // in minutes
  },
  isActive: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Service', serviceSchema);
