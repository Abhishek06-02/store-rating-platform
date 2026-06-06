const express = require('express');
const router = express.Router();
const {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore
} = require('../controllers/storeController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes
router.get('/', getAllStores);
router.get('/:id', getStoreById);

// Protected routes (Requires authentication & specific roles)
router.post('/', protect, authorize('StoreOwner', 'SystemAdmin'), createStore);
router.put('/:id', protect, authorize('StoreOwner', 'SystemAdmin'), updateStore);
router.delete('/:id', protect, authorize('StoreOwner', 'SystemAdmin'), deleteStore);

module.exports = router;
