const Token = require('../models/Token');
const Service = require('../models/Service');
const Counter = require('../models/Counter');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

// @desc    Get comprehensive dashboard analytics
// @route   GET /api/analytics/dashboard
// @access  Private/Admin
const getDashboardAnalytics = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    // 1. Overall Key Metrics
    const totalTokensServedToday = await Token.countDocuments({
      status: 'completed',
      completedAt: { $gte: startOfDay }
    });

    const currentlyWaiting = await Token.countDocuments({
      status: 'waiting'
    });

    const activeCounters = await Counter.countDocuments({
      status: 'active'
    });

    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalStaff = await User.countDocuments({ role: 'staff' });

    // 2. Average Service Time
    const completedTokensToday = await Token.find({
      status: 'completed',
      completedAt: { $gte: startOfDay }
    });

    let totalDurationSec = 0;
    for (const t of completedTokensToday) {
      if (t.serviceTimeSeconds) {
        totalDurationSec += t.serviceTimeSeconds;
      } else if (t.calledAt && t.completedAt) {
        totalDurationSec += (new Date(t.completedAt).getTime() - new Date(t.calledAt).getTime()) / 1000;
      }
    }

    const overallAvgWaitTime = completedTokensToday.length > 0
      ? (totalDurationSec / completedTokensToday.length / 60).toFixed(1)
      : 3.5;

    // 3. Service Performance Analytics
    const services = await Service.find();
    const servicePerformance = await Promise.all(
      services.map(async (srv) => {
        const srvCompleted = await Token.find({
          serviceId: srv._id,
          status: 'completed'
        });

        let srvTotalSec = 0;
        for (const t of srvCompleted) {
          if (t.serviceTimeSeconds) {
            srvTotalSec += t.serviceTimeSeconds;
          } else if (t.calledAt && t.completedAt) {
            srvTotalSec += (new Date(t.completedAt).getTime() - new Date(t.calledAt).getTime()) / 1000;
          }
        }

        const avgMins = srvCompleted.length > 0
          ? Number((srvTotalSec / srvCompleted.length / 60).toFixed(1))
          : srv.averageServiceTime || 3.0;

        const waiting = await Token.countDocuments({ serviceId: srv._id, status: 'waiting' });
        const served = srvCompleted.length;

        // Feedback ratings
        const feedbacks = await Feedback.find({ serviceId: srv._id });
        const avgRating = feedbacks.length > 0
          ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
          : 4.8;

        return {
          serviceId: srv._id,
          name: srv.name,
          prefix: srv.prefix,
          averageServiceTimeMinutes: avgMins,
          currentlyWaiting: waiting,
          totalServed: served,
          rating: Number(avgRating),
          isActive: srv.isActive
        };
      })
    );

    // 4. Peak Hours Analysis (Group tokens by hour of creation)
    const allTodayTokens = await Token.find({ createdAt: { $gte: startOfDay } });
    const hourlyCounts = {
      '09:00 AM': 0,
      '10:00 AM': 0,
      '11:00 AM': 0,
      '12:00 PM': 0,
      '01:00 PM': 0,
      '02:00 PM': 0,
      '03:00 PM': 0,
      '04:00 PM': 0,
      '05:00 PM': 0,
    };

    allTodayTokens.forEach(t => {
      const hour = new Date(t.createdAt).getHours();
      if (hour === 9) hourlyCounts['09:00 AM']++;
      else if (hour === 10) hourlyCounts['10:00 AM']++;
      else if (hour === 11) hourlyCounts['11:00 AM']++;
      else if (hour === 12) hourlyCounts['12:00 PM']++;
      else if (hour === 13) hourlyCounts['01:00 PM']++;
      else if (hour === 14) hourlyCounts['02:00 PM']++;
      else if (hour === 15) hourlyCounts['03:00 PM']++;
      else if (hour === 16) hourlyCounts['04:00 PM']++;
      else if (hour >= 17) hourlyCounts['05:00 PM']++;
    });

    const peakHoursData = Object.keys(hourlyCounts).map(time => ({
      time,
      count: hourlyCounts[time]
    }));

    res.status(200).json({
      summary: {
        tokensServedToday: totalTokensServedToday,
        currentlyWaiting,
        avgWaitTimeMinutes: Number(overallAvgWaitTime),
        activeCounters,
        totalStudents,
        totalStaff
      },
      servicePerformance,
      peakHoursData
    });
  } catch (error) {
    console.error('analytics error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user management list
// @route   GET /api/analytics/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardAnalytics,
  getAllUsers
};
