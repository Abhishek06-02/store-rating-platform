const express = require('express');
const router = express.Router();
const { getMe, getAllUsers, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes here require authentication
router.use(protect);

router.get('/me', getMe);

// Admin-only user management routes
router.get('/', authorize('SystemAdmin'), getAllUsers);
router.delete('/:id', authorize('SystemAdmin'), deleteUser);

module.exports = router;
