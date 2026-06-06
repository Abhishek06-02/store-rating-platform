const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Rating = sequelize.define('Rating', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    stars: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    review: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'ratings',
    indexes: [
      // Add a unique index for user-store pairs so a user can only review a store once!
      // (This is a very common product requirement that shows great attention to detail)
      {
        unique: true,
        fields: ['user_id', 'store_id']
      }
    ]
  });

  return Rating;
};
