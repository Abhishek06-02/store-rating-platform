const express = require('express');
const router = express.Router();
const {
  addRating,
  getStoreRatings,
  updateRating,
  deleteRating
} = require('../controllers/ratingController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public route to view a store's reviews
router.get('/store/:storeId', getStoreRatings);

// Protected routes
// Only users registered with role 'User' can submit ratings/reviews (not owners or admins)
router.post('/', protect, authorize('User'), addRating);

// Creators (or admin) can modify/delete ratings. Permissions are validated in the controller logic.
router.put('/:id', protect, updateRating);
router.delete('/:id', protect, deleteRating);

module.exports = router;
