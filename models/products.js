const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/connection');

const products = sequelize.define(
  'products',
  {
    id: {
      type: Sequelize.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    seller_id: {
      type: Sequelize.BIGINT,
      allowNull: false,
    },
    product_name: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    product_description: {
      type: Sequelize.TEXT,
    },
    brands: {
      type: Sequelize.JSONB,
      defaultValue: [],
    },
    created_at: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW,
    },
    updated_at: {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW,
    },
  },
  {
    tableName: 'products',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = products;
