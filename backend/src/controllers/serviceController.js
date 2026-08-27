const Service = require('../models/Service');
const Token = require('../models/Token');
const Counter = require('../models/Counter');
const { calculateDynamicETA } = require('../utils/calculateETA');

// @desc    Get all active services with live queue stats & ETA
// @route   GET /api/services
// @access  Public
const getServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });
    
    // Enrich each service with live queue stats
    const enrichedServices = await Promise.all(
      services.map(async (service) => {
        const waitingCount = await Token.countDocuments({
          serviceId: service._id,
          status: 'waiting'
        });

        const activeCounters = await Counter.countDocuments({
          serviceId: service._id,
          status: 'active'
        });

        const totalCounters = await Counter.countDocuments({
          serviceId: service._id
        });

        const breakCounters = await Counter.countDocuments({
          serviceId: service._id,
          status: 'break'
        });

        const etaInfo = await calculateDynamicETA(service._id, waitingCount);

        // Peak indicator: waiting count > 5 is peak
        const isPeakHour = waitingCount >= 5;

        // All counters on break = totalCounters > 0 AND no active counters
        const allCountersOnBreak = totalCounters > 0 && activeCounters === 0;

        return {
          ...service.toObject(),
          waitingCount,
          activeCounters,
          totalCounters,
          breakCounters,
          allCountersOnBreak,
          estimatedWaitMinutes: etaInfo.estimatedMinutes,
          averageServiceTime: etaInfo.averageServiceTime,
          isPeakHour
        };
      })
    );

    res.status(200).json(enrichedServices);
  } catch (error) {
    console.error('getServices error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a service
// @route   POST /api/services
// @access  Private/Admin
const createService = async (req, res) => {
  try {
    const { name, description, prefix, location, operatingHours, averageServiceTime } = req.body;
    
    const service = await Service.create({
      name,
      description,
      prefix: prefix || name.substring(0, 1).toUpperCase(),
      location: location || 'Main Campus',
      operatingHours: operatingHours || '09:00 AM - 05:00 PM',
      averageServiceTime: averageServiceTime || 3
    });

    // Automatically create Counter 1 for this new service
    await Counter.create({
      counterNumber: 1,
      serviceId: service._id,
      status: 'active'
    });

    res.status(201).json(service);
  } catch (error) {
    console.error('createService error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a service
// @route   PATCH /api/services/:id
// @access  Private/Admin
const updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.status(200).json(service);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete/Deactivate a service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.status(200).json({ message: 'Service deactivated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getServices,
  createService,
  updateService,
  deleteService
};
