const Counter = require('../models/Counter');
const Service = require('../models/Service');
const User = require('../models/User');

// @desc    Get all counters
// @route   GET /api/counters
// @access  Private/Admin/Staff
const getCounters = async (req, res) => {
  try {
    const counters = await Counter.find()
      .populate('serviceId', 'name prefix location')
      .populate('staffId', 'name email role')
      .populate('currentToken', 'tokenNumber status');
    res.status(200).json(counters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a counter
// @route   POST /api/counters
// @access  Private/Admin
const createCounter = async (req, res) => {
  try {
    const { counterNumber, serviceId, staffId } = req.body;
    const counter = await Counter.create({
      counterNumber,
      serviceId,
      staffId: staffId || null,
      status: 'active'
    });
    const populated = await Counter.findById(counter._id)
      .populate('serviceId', 'name prefix')
      .populate('staffId', 'name');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update counter
// @route   PATCH /api/counters/:id
// @access  Private/Admin
const updateCounter = async (req, res) => {
  try {
    const counter = await Counter.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('serviceId', 'name prefix')
      .populate('staffId', 'name');
    if (!counter) {
      return res.status(404).json({ message: 'Counter not found' });
    }
    res.status(200).json(counter);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete counter
// @route   DELETE /api/counters/:id
// @access  Private/Admin
const deleteCounter = async (req, res) => {
  try {
    const counter = await Counter.findByIdAndDelete(req.params.id);
    if (!counter) {
      return res.status(404).json({ message: 'Counter not found' });
    }
    res.status(200).json({ message: 'Counter deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getCounters,
  createCounter,
  updateCounter,
  deleteCounter
};
