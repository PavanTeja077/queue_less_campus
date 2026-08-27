const Token = require('../models/Token');
const Service = require('../models/Service');
const Counter = require('../models/Counter');
const { calculateDynamicETA } = require('../utils/calculateETA');

// Priority rank for ordering
const PRIORITY_ORDER = {
  emergency: 1,
  faculty: 2,
  staff: 3,
  normal: 4
};

// @desc    Generate a new token for a service
// @route   POST /api/tokens
// @access  Private/Student
const generateToken = async (req, res) => {
  try {
    const { serviceId, priority = 'normal' } = req.body;
    
    if (!serviceId) {
      return res.status(400).json({ message: 'Service ID is required' });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found or inactive' });
    }

    // Check if user already has an active token (waiting or serving)
    const existingToken = await Token.findOne({
      userId: req.user._id,
      status: { $in: ['waiting', 'serving'] }
    }).populate('serviceId', 'name prefix location');
    
    if (existingToken) {
      return res.status(400).json({ 
        message: `You already have an active token (${existingToken.tokenNumber}) for ${existingToken.serviceId?.name}`,
        activeToken: existingToken 
      });
    }

    // Check if at least one counter is active (not on break)
    const activeCounterCount = await Counter.countDocuments({
      serviceId,
      status: 'active'
    });
    if (activeCounterCount === 0) {
      return res.status(400).json({ 
        message: 'All counters for this service are currently on break. Please try again later.' 
      });
    }

    // Generate token number (e.g., C101, L102 or prefix + count)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const count = await Token.countDocuments({
      serviceId,
      createdAt: { $gte: today }
    });
    
    const prefix = service.prefix || service.name.substring(0, 1).toUpperCase();
    const tokenNumber = `${prefix}${100 + count + 1}`;

    // Count people ahead
    const peopleAhead = await Token.countDocuments({
      serviceId,
      status: 'waiting'
    });

    const etaData = await calculateDynamicETA(serviceId, peopleAhead);

    const token = await Token.create({
      tokenNumber,
      userId: req.user._id,
      serviceId,
      priority: priority.toLowerCase(),
      estimatedWaitMinutes: etaData.estimatedMinutes
    });

    const populatedToken = await Token.findById(token._id).populate('serviceId', 'name prefix location averageServiceTime');

    // Notify queue via socket room
    if (req.io) {
      req.io.to(serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: serviceId.toString(),
        action: 'TOKEN_GENERATED'
      });
    }

    res.status(201).json({
      token: populatedToken,
      peopleAhead,
      eta: etaData
    });
  } catch (error) {
    console.error('generateToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's current or recently completed token
// @route   GET /api/tokens/my
// @access  Private
const getMyToken = async (req, res) => {
  try {
    // 1. Look for active token (waiting or serving)
    let token = await Token.findOne({
      userId: req.user._id,
      status: { $in: ['waiting', 'serving'] }
    })
      .populate('serviceId', 'name prefix location operatingHours averageServiceTime')
      .populate({
        path: 'counterId',
        select: 'counterNumber status'
      });

    // 2. If no active token, check if there is a recently completed token (within last 10 mins)
    let recentlyCompleted = false;
    if (!token) {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
      const recent = await Token.findOne({
        userId: req.user._id,
        status: 'completed',
        completedAt: { $gte: tenMinutesAgo }
      })
        .sort('-completedAt')
        .populate('serviceId', 'name prefix location');

      if (recent) {
        return res.status(200).json({
          token: recent,
          peopleAhead: 0,
          eta: { estimatedMinutes: 0, averageServiceTime: 0, activeCounters: 0 },
          currentServing: null,
          isCompleted: true
        });
      }

      return res.status(200).json({ token: null, peopleAhead: 0, eta: null });
    }

    // Calculate people ahead for waiting tokens
    let peopleAhead = 0;
    let etaData = { estimatedMinutes: 1, averageServiceTime: 3, activeCounters: 1 };

    if (token.status === 'waiting') {
      peopleAhead = await Token.countDocuments({
        serviceId: token.serviceId._id || token.serviceId,
        status: 'waiting',
        createdAt: { $lt: token.createdAt }
      });
      etaData = await calculateDynamicETA(token.serviceId._id || token.serviceId, peopleAhead);
    } else if (token.status === 'serving') {
      peopleAhead = 0;
      etaData = { estimatedMinutes: 0, averageServiceTime: 2, activeCounters: 1 };
    }

    // Find currently serving token for this service
    const currentlyServingToken = await Token.findOne({
      serviceId: token.serviceId._id || token.serviceId,
      status: 'serving'
    }).select('tokenNumber counterId');

    res.status(200).json({
      token,
      peopleAhead,
      eta: etaData,
      currentServing: currentlyServingToken
    });
  } catch (error) {
    console.error('getMyToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cancel an active token
// @route   PATCH /api/tokens/:id/cancel
// @access  Private
const cancelToken = async (req, res) => {
  try {
    const token = await Token.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!token) {
      return res.status(404).json({ message: 'Active token not found' });
    }

    if (token.status === 'completed') {
      return res.status(400).json({ message: 'Completed token cannot be cancelled' });
    }

    const serviceId = token.serviceId;
    token.status = 'cancelled';
    await token.save();

    // If counter was serving it, reset counter
    if (token.counterId) {
      await Counter.findByIdAndUpdate(token.counterId, { currentToken: null });
    }

    if (req.io) {
      req.io.to(serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: serviceId.toString(),
        action: 'TOKEN_CANCELLED'
      });
    }

    res.status(200).json({ message: 'Token cancelled successfully', token });
  } catch (error) {
    console.error('cancelToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user token history
// @route   GET /api/tokens/history
// @access  Private
const getTokenHistory = async (req, res) => {
  try {
    const tokens = await Token.find({ userId: req.user._id })
      .sort('-createdAt')
      .limit(30)
      .populate('serviceId', 'name prefix location')
      .populate('counterId', 'counterNumber');

    res.status(200).json(tokens);
  } catch (error) {
    console.error('getTokenHistory error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify QR code or Token number (for Staff)
// @route   GET /api/tokens/verify/:tokenNumberOrId
// @access  Private/Staff
const verifyToken = async (req, res) => {
  try {
    const { tokenNumberOrId } = req.params;

    let query = { tokenNumber: tokenNumberOrId.toUpperCase() };
    if (tokenNumberOrId.match(/^[0-9a-fA-F]{24}$/)) {
      query = { _id: tokenNumberOrId };
    }

    const token = await Token.findOne(query)
      .populate('userId', 'name email studentId')
      .populate('serviceId', 'name location')
      .populate('counterId', 'counterNumber');

    if (!token) {
      return res.status(404).json({ message: 'Invalid or unknown token' });
    }

    res.status(200).json(token);
  } catch (error) {
    console.error('verifyToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  generateToken,
  getMyToken,
  cancelToken,
  getTokenHistory,
  verifyToken
};
