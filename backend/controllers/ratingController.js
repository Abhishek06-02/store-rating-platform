const { Rating, Store, User } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Add a rating/review to a store
// @route   POST /api/ratings
// @access  Private (User only)
const addRating = asyncHandler(async (req, res) => {
  const { storeId, stars, review } = req.body;

  // Validation
  if (!storeId || !stars) {
    res.status(400);
    throw new Error('Please provide storeId and star rating.');
  }

  const numericStars = parseInt(stars, 10);
  if (isNaN(numericStars) || numericStars < 1 || numericStars > 5) {
    res.status(400);
    throw new Error('Rating must be an integer between 1 and 5.');
  }

  // Check if store exists
  const store = await Store.findByPk(storeId);
  if (!store) {
    res.status(404);
    throw new Error('Store not found.');
  }

  // Prevent user from rating a store multiple times
  const existingRating = await Rating.findOne({
    where: {
      userId: req.user.id,
      storeId
    }
  });

  if (existingRating) {
    res.status(400);
    throw new Error('You have already submitted a rating for this store. You can edit your existing rating instead.');
  }

  // Create rating
  const rating = await Rating.create({
    stars: numericStars,
    review,
    storeId,
    userId: req.user.id
  });

  // Fetch the rating with user info to return
  const ratingWithUser = await Rating.findByPk(rating.id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'username']
      }
    ]
  });

  res.status(201).json({
    status: 'success',
    data: ratingWithUser
  });
});

// @desc    Get all ratings for a store
// @route   GET /api/ratings/store/:storeId
// @access  Public
const getStoreRatings = asyncHandler(async (req, res) => {
  const ratings = await Rating.findAll({
    where: { storeId: req.params.storeId },
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'username']
      }
    ],
    order: [['createdAt', 'DESC']]
  });

  res.status(200).json({
    status: 'success',
    results: ratings.length,
    data: ratings
  });
});

// @desc    Update a rating/review
// @route   PUT /api/ratings/:id
// @access  Private (Creator of rating, SystemAdmin)
const updateRating = asyncHandler(async (req, res) => {
  const { stars, review } = req.body;
  const rating = await Rating.findByPk(req.params.id);

  if (!rating) {
    res.status(404);
    throw new Error('Rating not found.');
  }

  // Check permissions: Must be creator of the rating or SystemAdmin
  if (rating.userId !== req.user.id && req.user.role !== 'SystemAdmin') {
    res.status(403);
    throw new Error('You do not have permission to edit this rating.');
  }

  if (stars !== undefined) {
    const numericStars = parseInt(stars, 10);
    if (isNaN(numericStars) || numericStars < 1 || numericStars > 5) {
      res.status(400);
      throw new Error('Rating must be an integer between 1 and 5.');
    }
    rating.stars = numericStars;
  }

  if (review !== undefined) {
    rating.review = review;
  }

  await rating.save();

  // Fetch updated rating with user details
  const updatedRating = await Rating.findByPk(rating.id, {
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'username']
      }
    ]
  });

  res.status(200).json({
    status: 'success',
    data: updatedRating
  });
});

// @desc    Delete a rating/review
// @route   DELETE /api/ratings/:id
// @access  Private (Creator of rating, SystemAdmin)
const deleteRating = asyncHandler(async (req, res) => {
  const rating = await Rating.findByPk(req.params.id);

  if (!rating) {
    res.status(404);
    throw new Error('Rating not found.');
  }

  // Check permissions: Must be creator of the rating or SystemAdmin
  if (rating.userId !== req.user.id && req.user.role !== 'SystemAdmin') {
    res.status(403);
    throw new Error('You do not have permission to delete this rating.');
  }

  await rating.destroy();

  res.status(200).json({
    status: 'success',
    message: 'Rating deleted successfully.'
  });
});

module.exports = {
  addRating,
  getStoreRatings,
  updateRating,
  deleteRating
};
