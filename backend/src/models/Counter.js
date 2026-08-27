const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  counterNumber: {
    type: Number,
    required: true,
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
  },
  staffId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  status: {
    type: String,
    enum: ['active', 'break', 'offline'],
    default: 'active',
  },
  currentToken: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Token',
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Counter', counterSchema);
