const express = require('express');
const router = express.Router();
const { 
  getQueue, 
  callNext, 
  completeToken, 
  skipToken, 
  recallToken, 
  toggleBreak,
  selectCounter 
} = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);
router.use(authorize('staff', 'admin'));

router.get('/queue', getQueue);
router.post('/next', callNext);
router.patch('/token/:id/complete', completeToken);
router.patch('/token/:id/skip', skipToken);
router.patch('/token/:id/recall', recallToken);
router.patch('/counter/break', toggleBreak);
router.post('/counter/select', selectCounter);

module.exports = router;
