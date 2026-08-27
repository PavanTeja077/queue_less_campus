const Feedback = require('../models/Feedback');
const Token = require('../models/Token');

// @desc    Submit feedback/rating for a completed token
// @route   POST /api/feedback
// @access  Private
const submitFeedback = async (req, res) => {
  try {
    const { tokenId, rating, comment } = req.body;

    if (!tokenId || !rating) {
      return res.status(400).json({ message: 'Token ID and rating are required' });
    }

    const token = await Token.findById(tokenId);
    if (!token) {
      return res.status(404).json({ message: 'Token not found' });
    }

    // Check if feedback already submitted for this token
    const existingFeedback = await Feedback.findOne({ tokenId });
    if (existingFeedback) {
      existingFeedback.rating = rating;
      existingFeedback.comment = comment || '';
      await existingFeedback.save();
      return res.status(200).json({ message: 'Feedback updated', feedback: existingFeedback });
    }

    const feedback = await Feedback.create({
      userId: req.user._id,
      tokenId,
      serviceId: token.serviceId,
      rating,
      comment: comment || ''
    });

    res.status(201).json({ message: 'Thank you for your feedback!', feedback });
  } catch (error) {
    console.error('submitFeedback error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get feedback for a service
// @route   GET /api/feedback/service/:serviceId
// @access  Private
const getServiceFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ serviceId: req.params.serviceId })
      .populate('userId', 'name')
      .sort('-createdAt')
      .limit(50);

    const avgRating = feedback.length > 0
      ? (feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length).toFixed(1)
      : 5.0;

    res.status(200).json({ feedback, avgRating: Number(avgRating), totalReviews: feedback.length });
  } catch (error) {
    console.error('getServiceFeedback error:', error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  submitFeedback,
  getServiceFeedback
};
