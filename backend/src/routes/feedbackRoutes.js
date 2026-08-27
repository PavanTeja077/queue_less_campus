const express = require('express');
const router = express.Router();
const { submitFeedback, getServiceFeedback } = require('../controllers/feedbackController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', submitFeedback);
router.get('/service/:serviceId', getServiceFeedback);

module.exports = router;
