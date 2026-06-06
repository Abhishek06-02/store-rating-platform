const { sequelize } = require('../config/db');

// Import model definitions
const createUserModel = require('./User');
const createStoreModel = require('./Store');
const createRatingModel = require('./Rating');

// Initialize models
const User = createUserModel(sequelize);
const Store = createStoreModel(sequelize);
const Rating = createRatingModel(sequelize);

// Set up associations

// User <-> Store (One-to-Many: User as StoreOwner can own multiple stores)
User.hasMany(Store, {
  foreignKey: {
    name: 'ownerId',
    allowNull: false
  },
  as: 'stores',
  onDelete: 'CASCADE'
});
Store.belongsTo(User, {
  foreignKey: {
    name: 'ownerId',
    allowNull: false
  },
  as: 'owner'
});

// Store <-> Rating (One-to-Many: Store has multiple ratings)
Store.hasMany(Rating, {
  foreignKey: {
    name: 'storeId',
    allowNull: false
  },
  as: 'ratings',
  onDelete: 'CASCADE'
});
Rating.belongsTo(Store, {
  foreignKey: {
    name: 'storeId',
    allowNull: false
  },
  as: 'store'
});

// User <-> Rating (One-to-Many: User submits multiple ratings)
User.hasMany(Rating, {
  foreignKey: {
    name: 'userId',
    allowNull: false
  },
  as: 'ratings',
  onDelete: 'CASCADE'
});
Rating.belongsTo(User, {
  foreignKey: {
    name: 'userId',
    allowNull: false
  },
  as: 'user'
});

module.exports = {
  sequelize,
  User,
  Store,
  Rating
};
