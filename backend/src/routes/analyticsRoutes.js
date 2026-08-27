const express = require('express');
const router = express.Router();
const { getDashboardAnalytics, getAllUsers } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/users', getAllUsers);

module.exports = router;
