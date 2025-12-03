const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/connection');

const admins = sequelize.define(
  'admins',
  {
    id: {
      type: Sequelize.BIGINT,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: Sequelize.TEXT,
      allowNull: false,
    },
    email: {
      type: Sequelize.TEXT,
      allowNull: false,
      unique: true,
    },
    role: {
      type: Sequelize.TEXT,
      allowNull: false,
      defaultValue: 'admin',
    },
    password: {
      type: Sequelize.TEXT,
      allowNull: false,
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
    updatedAt: 'updated_at',
    createdAt: 'created_at',
  }
);

module.exports = admins;
