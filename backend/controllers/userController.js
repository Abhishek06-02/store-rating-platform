const { User } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    status: 'success',
    data: {
      id: req.user.id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt
    }
  });
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.findAll({
    attributes: { exclude: ['password'] }
  });

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: users
  });
});

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  // Prevent admin from deleting themselves
  if (user.id === req.user.id) {
    res.status(400);
    throw new Error('You cannot delete your own administrative user account.');
  }

  await user.destroy();

  res.status(200).json({
    status: 'success',
    message: 'User account successfully deleted.'
  });
});

module.exports = {
  getMe,
  getAllUsers,
  deleteUser
};
