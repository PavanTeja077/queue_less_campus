const Token = require('../models/Token');
const Counter = require('../models/Counter');
const Service = require('../models/Service');
const { calculateDynamicETA } = require('../utils/calculateETA');

// Priority ranking
const getPriorityScore = (p) => {
  switch (p) {
    case 'emergency': return 1;
    case 'faculty': return 2;
    case 'staff': return 3;
    default: return 4;
  }
};

// @desc    Get queue and statistics for staff's counter
// @route   GET /api/staff/queue
// @access  Private/Staff
const getQueue = async (req, res) => {
  try {
    // 1. Find assigned counter or create default one if needed
    let counter = await Counter.findOne({ staffId: req.user._id }).populate('serviceId');
    
    // If no counter assigned, look for any unassigned counter or default counter
    if (!counter) {
      counter = await Counter.findOne().populate('serviceId');
      if (counter) {
        counter.staffId = req.user._id;
        await counter.save();
      } else {
        const anyService = await Service.findOne({ isActive: true });
        if (anyService) {
          counter = await Counter.create({
            counterNumber: 1,
            serviceId: anyService._id,
            staffId: req.user._id,
            status: 'active'
          });
          counter = await Counter.findById(counter._id).populate('serviceId');
        }
      }
    }

    if (!counter) {
      return res.status(404).json({ message: 'No counter available. Please create a service first.' });
    }

    // 2. Fetch waiting tokens sorted by priority and createdAt
    const rawWaitingTokens = await Token.find({ 
      serviceId: counter.serviceId._id,
      status: 'waiting'
    }).populate('userId', 'name email studentId').sort('createdAt');

    // Priority sorting
    const waitingTokens = rawWaitingTokens.sort((a, b) => {
      const pDiff = getPriorityScore(a.priority) - getPriorityScore(b.priority);
      if (pDiff !== 0) return pDiff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    // 3. Fetch current token
    let currentToken = null;
    if (counter.currentToken) {
      currentToken = await Token.findById(counter.currentToken)
        .populate('userId', 'name email studentId')
        .populate('serviceId', 'name prefix');
    }

    // 4. Calculate today's stats for this staff/counter
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const completedToday = await Token.find({
      serviceId: counter.serviceId._id,
      counterId: counter._id,
      status: 'completed',
      completedAt: { $gte: startOfDay }
    });

    let totalDurationSec = 0;
    for (const t of completedToday) {
      if (t.serviceTimeSeconds) {
        totalDurationSec += t.serviceTimeSeconds;
      } else if (t.calledAt && t.completedAt) {
        totalDurationSec += (new Date(t.completedAt).getTime() - new Date(t.calledAt).getTime()) / 1000;
      }
    }

    const avgServiceTimeMin = completedToday.length > 0
      ? (totalDurationSec / completedToday.length / 60).toFixed(1)
      : (counter.serviceId?.averageServiceTime || 3.0);

    const stats = {
      tokensServedToday: completedToday.length,
      averageServiceTimeMinutes: Number(avgServiceTimeMin),
      currentQueueLength: waitingTokens.length,
      counterStatus: counter.status
    };

    // Get all available counters for this service for switching
    const allCounters = await Counter.find({ serviceId: counter.serviceId._id });
    const allServices = await Service.find({ isActive: true });

    res.status(200).json({ 
      waitingTokens, 
      currentToken, 
      counter, 
      stats,
      allCounters,
      allServices
    });
  } catch (error) {
    console.error('staff getQueue error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Call next token (with priority support)
// @route   POST /api/staff/next
// @access  Private/Staff
const callNext = async (req, res) => {
  try {
    const counter = await Counter.findOne({ staffId: req.user._id });
    if (!counter) {
      return res.status(404).json({ message: 'No counter assigned to you' });
    }

    if (counter.status === 'break') {
      return res.status(400).json({ message: 'Counter is on break. Resume counter first.' });
    }

    // Auto-complete existing current token if still marked serving
    if (counter.currentToken) {
      const prevToken = await Token.findById(counter.currentToken);
      if (prevToken && prevToken.status === 'serving') {
        prevToken.status = 'completed';
        prevToken.completedAt = new Date();
        if (prevToken.calledAt) {
          prevToken.serviceTimeSeconds = (new Date(prevToken.completedAt).getTime() - new Date(prevToken.calledAt).getTime()) / 1000;
        }
        await prevToken.save();
      }
    }

    // Find waiting tokens for this service
    const rawTokens = await Token.find({
      serviceId: counter.serviceId,
      status: 'waiting'
    }).sort('createdAt');

    if (rawTokens.length === 0) {
      counter.currentToken = null;
      await counter.save();
      return res.status(404).json({ message: 'No more tokens in queue' });
    }

    // Prioritize emergency > faculty > staff > normal
    const sortedTokens = rawTokens.sort((a, b) => {
      const pDiff = getPriorityScore(a.priority) - getPriorityScore(b.priority);
      if (pDiff !== 0) return pDiff;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });

    const nextToken = sortedTokens[0];

    // Update token status
    nextToken.status = 'serving';
    nextToken.calledAt = new Date();
    nextToken.counterId = counter._id;
    await nextToken.save();

    // Update counter
    counter.currentToken = nextToken._id;
    await counter.save();

    // Emit Socket.IO event to all clients in service room
    if (req.io) {
      req.io.to(counter.serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: counter.serviceId.toString(),
        calledToken: nextToken.tokenNumber,
        counterNumber: counter.counterNumber,
        action: 'CALL_NEXT'
      });
    }

    const populatedNextToken = await Token.findById(nextToken._id)
      .populate('userId', 'name email studentId')
      .populate('serviceId', 'name prefix');

    res.status(200).json(populatedNextToken);
  } catch (error) {
    console.error('staff callNext error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark token as completed
// @route   PATCH /api/staff/token/:id/complete
// @access  Private/Staff
const completeToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) {
      return res.status(404).json({ message: 'Token not found' });
    }

    token.status = 'completed';
    token.completedAt = new Date();
    if (token.calledAt) {
      token.serviceTimeSeconds = (new Date(token.completedAt).getTime() - new Date(token.calledAt).getTime()) / 1000;
    } else {
      token.serviceTimeSeconds = 120; // 2 min default
    }
    await token.save();

    // Clear current counter's currentToken
    const counter = await Counter.findOne({ staffId: req.user._id });
    if (counter && counter.currentToken && counter.currentToken.toString() === req.params.id) {
      counter.currentToken = null;
      await counter.save();
    }

    // Broadcast update
    if (req.io) {
      req.io.to(token.serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: token.serviceId.toString(),
        completedToken: token.tokenNumber,
        action: 'TOKEN_COMPLETED'
      });
    }

    res.status(200).json({ message: 'Token marked completed', token });
  } catch (error) {
    console.error('staff completeToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Skip token (when student is absent)
// @route   PATCH /api/staff/token/:id/skip
// @access  Private/Staff
const skipToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) {
      return res.status(404).json({ message: 'Token not found' });
    }

    token.status = 'skipped';
    await token.save();

    const counter = await Counter.findOne({ staffId: req.user._id });
    if (counter && counter.currentToken && counter.currentToken.toString() === req.params.id) {
      counter.currentToken = null;
      await counter.save();
    }

    if (req.io) {
      req.io.to(token.serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: token.serviceId.toString(),
        skippedToken: token.tokenNumber,
        action: 'TOKEN_SKIPPED'
      });
    }

    res.status(200).json({ message: 'Token skipped', token });
  } catch (error) {
    console.error('staff skipToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Recall token (re-announce or call back)
// @route   PATCH /api/staff/token/:id/recall
// @access  Private/Staff
const recallToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);
    if (!token) {
      return res.status(404).json({ message: 'Token not found' });
    }

    token.status = 'serving';
    token.calledAt = new Date();
    await token.save();

    const counter = await Counter.findOne({ staffId: req.user._id });
    if (counter) {
      counter.currentToken = token._id;
      await counter.save();
    }

    if (req.io) {
      req.io.to(token.serviceId.toString()).emit('QUEUE_UPDATED', {
        serviceId: token.serviceId.toString(),
        recalledToken: token.tokenNumber,
        action: 'TOKEN_RECALLED'
      });
    }

    res.status(200).json({ message: 'Token recalled', token });
  } catch (error) {
    console.error('staff recallToken error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Toggle counter break / active status
// @route   PATCH /api/staff/counter/break
// @access  Private/Staff
const toggleBreak = async (req, res) => {
  try {
    const counter = await Counter.findOne({ staffId: req.user._id });
    if (!counter) {
      return res.status(404).json({ message: 'No counter assigned to you' });
    }

    counter.status = counter.status === 'break' ? 'active' : 'break';
    await counter.save();

    if (req.io) {
      const payload = {
        serviceId: counter.serviceId.toString(),
        counterNumber: counter.counterNumber,
        status: counter.status,
        action: 'COUNTER_STATUS_CHANGED'
      };
      req.io.to(counter.serviceId.toString()).emit('QUEUE_UPDATED', payload);
      req.io.to('campus_global').emit('QUEUE_UPDATED', payload);
    }

    res.status(200).json({ status: counter.status, counter });
  } catch (error) {
    console.error('staff toggleBreak error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Assign or switch to another counter
// @route   POST /api/staff/counter/select
// @access  Private/Staff
const selectCounter = async (req, res) => {
  try {
    const { counterId, serviceId } = req.body;
    let counter;

    if (counterId) {
      counter = await Counter.findById(counterId);
      if (counter) {
        counter.staffId = req.user._id;
        counter.status = 'active';
        await counter.save();
      }
    } else if (serviceId) {
      // Find counter for this service
      counter = await Counter.findOne({ serviceId });
      if (counter) {
        counter.staffId = req.user._id;
        counter.status = 'active';
        await counter.save();
      }
    }

    res.status(200).json({ message: 'Counter selected', counter });
  } catch (error) {
    console.error('selectCounter error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getQueue,
  callNext,
  completeToken,
  skipToken,
  recallToken,
  toggleBreak,
  selectCounter
};
