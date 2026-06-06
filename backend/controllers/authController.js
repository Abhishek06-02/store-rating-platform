const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

// Helper to generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'your_jwt_secret_key_change_me_in_production', {
    expiresIn: process.env.JWT_EXPIRE || '24h'
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = asyncHandler(async (req, res) => {
  const { username, email, password, role } = req.body;

  // Validate request fields
  if (!username || !email || !password) {
    res.status(400);
    throw new Error('Please provide username, email, and password.');
  }

  // Check if role is valid
  if (role && !['User', 'StoreOwner'].includes(role)) {
    res.status(400);
    throw new Error('Invalid user role registration attempt.');
  }

  // Check if user already exists
  const userExists = await User.findOne({
    where: { email }
  });
  if (userExists) {
    res.status(400);
    throw new Error('User with this email already exists.');
  }

  const usernameExists = await User.findOne({
    where: { username }
  });
  if (usernameExists) {
    res.status(400);
    throw new Error('Username is already taken.');
  }

  // Create user
  const user = await User.create({
    username,
    email,
    password,
    role: role || 'User' // Default to normal User
  });

  if (user) {
    res.status(201).json({
      status: 'success',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user.id)
      }
    });
  } else {
    res.status(400);
    throw new Error('Invalid user data.');
  }
});

// @desc    Authenticate a user & get token
// @route   POST /api/auth/login
// @access  Public
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate request fields
  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password.');
  }

  // Check user exists
  const user = await User.findOne({ where: { email } });

  if (user && (await user.comparePassword(password))) {
    res.status(200).json({
      status: 'success',
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        token: generateToken(user.id)
      }
    });
  } else {
    res.status(401);
    throw new Error('Invalid email or password.');
  }
});

module.exports = {
  register,
  login
};
