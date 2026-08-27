const express = require('express');
const router = express.Router();
const { 
  generateToken, 
  getMyToken, 
  cancelToken, 
  getTokenHistory,
  verifyToken 
} = require('../controllers/tokenController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', generateToken);
router.get('/my', getMyToken);
router.get('/history', getTokenHistory);
router.patch('/:id/cancel', cancelToken);
router.get('/verify/:tokenNumberOrId', authorize('staff', 'admin'), verifyToken);

module.exports = router;
