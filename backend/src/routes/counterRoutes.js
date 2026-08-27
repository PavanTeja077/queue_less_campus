const express = require('express');
const router = express.Router();
const { 
  getCounters, 
  createCounter, 
  updateCounter, 
  deleteCounter 
} = require('../controllers/counterController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(getCounters)
  .post(authorize('admin'), createCounter);

router.route('/:id')
  .patch(authorize('admin'), updateCounter)
  .delete(authorize('admin'), deleteCounter);

module.exports = router;
