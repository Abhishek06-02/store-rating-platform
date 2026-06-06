const { Store, Rating, User } = require('../models');
const { sequelize } = require('../models');
const { asyncHandler } = require('../middleware/errorMiddleware');

// @desc    Get all stores with average ratings
// @route   GET /api/stores
// @access  Public
const getAllStores = asyncHandler(async (req, res, next) => {
  try {
    const stores = await Store.findAll({
      attributes: {
        include: [
          [
            sequelize.literal(`(
              SELECT COALESCE(AVG(stars), 0)
              FROM ratings AS rating
              WHERE rating.store_id = Store.id
            )`),
            'averageRating'
          ],
          [
            sequelize.literal(`(
              SELECT COUNT(*)
              FROM ratings AS rating
              WHERE rating.store_id = Store.id
            )`),
            'totalReviews'
          ]
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json({
      status: 'success',
      results: stores.length,
      data: stores
    });
  } catch (error) {
    console.error('*** Error in getAllStores controller method:', error);
    res.status(500).json({
      status: 'error',
      message: 'Internal server error while fetching stores.',
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// @desc    Get store details by ID with reviews
// @route   GET /api/stores/:id
// @access  Public
const getStoreById = asyncHandler(async (req, res) => {
  const store = await Store.findByPk(req.params.id, {
    include: [
      {
        model: Rating,
        as: 'ratings',
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'username']
          }
        ],
        order: [['createdAt', 'DESC']]
      },
      {
        model: User,
        as: 'owner',
        attributes: ['id', 'username', 'email']
      }
    ],
    attributes: {
      include: [
        [
          sequelize.literal(`(
            SELECT COALESCE(AVG(stars), 0)
            FROM ratings AS rating
            WHERE rating.store_id = Store.id
          )`),
          'averageRating'
        ],
        [
          sequelize.literal(`(
            SELECT COUNT(*)
            FROM ratings AS rating
            WHERE rating.store_id = Store.id
          )`),
          'totalReviews'
        ]
      ]
    }
  });

  if (!store) {
    res.status(404);
    throw new Error('Store not found.');
  }

  res.status(200).json({
    status: 'success',
    data: store
  });
});

// @desc    Create a new store
// @route   POST /api/stores
// @access  Private (StoreOwner, SystemAdmin)
const createStore = asyncHandler(async (req, res) => {
  const { name, address, description } = req.body;

  if (!name || !address) {
    res.status(400);
    throw new Error('Please provide store name and address.');
  }

  // Create store with logged-in user as the owner
  const store = await Store.create({
    name,
    address,
    description,
    ownerId: req.user.id
  });

  res.status(201).json({
    status: 'success',
    data: store
  });
});

// @desc    Update a store
// @route   PUT /api/stores/:id
// @access  Private (StoreOwner, SystemAdmin)
const updateStore = asyncHandler(async (req, res) => {
  const { name, address, description } = req.body;
  const store = await Store.findByPk(req.params.id);

  if (!store) {
    res.status(404);
    throw new Error('Store not found.');
  }

  // Check permissions: Must be owner of the store or SystemAdmin
  if (store.ownerId !== req.user.id && req.user.role !== 'SystemAdmin') {
    res.status(403);
    throw new Error('You do not have permission to update this store.');
  }

  store.name = name || store.name;
  store.address = address || store.address;
  store.description = description !== undefined ? description : store.description;

  await store.save();

  res.status(200).json({
    status: 'success',
    data: store
  });
});

// @desc    Delete a store
// @route   DELETE /api/stores/:id
// @access  Private (StoreOwner, SystemAdmin)
const deleteStore = asyncHandler(async (req, res) => {
  const store = await Store.findByPk(req.params.id);

  if (!store) {
    res.status(404);
    throw new Error('Store not found.');
  }

  // Check permissions: Must be owner of the store or SystemAdmin
  if (store.ownerId !== req.user.id && req.user.role !== 'SystemAdmin') {
    res.status(403);
    throw new Error('You do not have permission to delete this store.');
  }

  await store.destroy();

  res.status(200).json({
    status: 'success',
    message: 'Store deleted successfully.'
  });
});

module.exports = {
  getAllStores,
  getStoreById,
  createStore,
  updateStore,
  deleteStore
};
