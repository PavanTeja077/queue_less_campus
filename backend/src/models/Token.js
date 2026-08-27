const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  tokenNumber: {
    type: String,
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
  },
  counterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Counter',
  },
  status: {
    type: String,
    enum: ['waiting', 'serving', 'completed', 'skipped', 'cancelled'],
    default: 'waiting',
  },
  priority: {
    type: String,
    enum: ['normal', 'faculty', 'staff', 'emergency'],
    default: 'normal',
  },
  calledAt: {
    type: Date,
  },
  completedAt: {
    type: Date,
  },
  serviceTimeSeconds: {
    type: Number,
    default: 0,
  },
  estimatedWaitMinutes: {
    type: Number,
    default: 5,
  }
}, {
  timestamps: true,
});

module.exports = mongoose.model('Token', tokenSchema);
