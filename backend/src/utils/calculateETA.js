const Token = require('../models/Token');
const Counter = require('../models/Counter');
const Service = require('../models/Service');

/**
 * Calculates dynamic ETA based on:
 * (people ahead * average service time) / active counters
 * @param {string} serviceId 
 * @param {number} peopleAhead 
 * @returns {Promise<{ estimatedMinutes: number, averageServiceTime: number, activeCounters: number, morningAvg: number, afternoonAvg: number }>}
 */
const calculateDynamicETA = async (serviceId, peopleAhead) => {
  try {
    const service = await Service.findById(serviceId);
    const defaultAvgTime = service?.averageServiceTime || 3; // Default in minutes

    // Find active counters for this service (excluding those on break or offline)
    const activeCountersCount = await Counter.countDocuments({
      serviceId,
      status: 'active'
    });
    const effectiveCounters = Math.max(1, activeCountersCount);

    // Calculate actual average service time from completed tokens today
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const completedTokens = await Token.find({
      serviceId,
      status: 'completed',
      calledAt: { $exists: true },
      completedAt: { $exists: true },
      createdAt: { $gte: startOfDay }
    }).select('calledAt completedAt');

    let totalServiceDurationMinutes = 0;
    let validCount = 0;
    let morningDuration = 0;
    let morningCount = 0;
    let afternoonDuration = 0;
    let afternoonCount = 0;

    for (const t of completedTokens) {
      if (t.calledAt && t.completedAt) {
        const durationMin = (new Date(t.completedAt).getTime() - new Date(t.calledAt).getTime()) / (1000 * 60);
        // Filter out extreme outliers (e.g. over 60 mins or negative)
        if (durationMin > 0.2 && durationMin < 60) {
          totalServiceDurationMinutes += durationMin;
          validCount++;

          const hour = new Date(t.completedAt).getHours();
          if (hour < 12) {
            morningDuration += durationMin;
            morningCount++;
          } else {
            afternoonDuration += durationMin;
            afternoonCount++;
          }
        }
      }
    }

    const calculatedAvg = validCount > 0 
      ? Number((totalServiceDurationMinutes / validCount).toFixed(1))
      : defaultAvgTime;

    const morningAvg = morningCount > 0 
      ? Number((morningDuration / morningCount).toFixed(1)) 
      : defaultAvgTime;

    const afternoonAvg = afternoonCount > 0 
      ? Number((afternoonDuration / afternoonCount).toFixed(1)) 
      : defaultAvgTime;

    // Smart ETA: (people ahead * avg service time) / active counters
    // If you are next in line (0 people ahead), wait is calculated as min(1, avg / 2)
    const calculatedMinutes = peopleAhead <= 0
      ? 1
      : Math.max(1, Math.round((peopleAhead * calculatedAvg) / effectiveCounters));

    return {
      estimatedMinutes: calculatedMinutes,
      averageServiceTime: calculatedAvg,
      activeCounters: effectiveCounters,
      morningAvg,
      afternoonAvg,
      completedTodayCount: validCount
    };
  } catch (error) {
    console.error('Error calculating ETA:', error);
    return {
      estimatedMinutes: Math.max(1, peopleAhead * 3),
      averageServiceTime: 3,
      activeCounters: 1,
      morningAvg: 3,
      afternoonAvg: 3,
      completedTodayCount: 0
    };
  }
};

module.exports = { calculateDynamicETA };
