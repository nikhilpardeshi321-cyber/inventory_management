const { Sequelize } = require('sequelize');
const { sequelize } = require('../config/connection');

const sellers = sequelize.define(
  'sellers',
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
      defaultValue: 'seller',
    },
    mobile_no: {
      type: Sequelize.NUMBER,
      allowNull: false,
    },
    country: {
      type: Sequelize.TEXT,
    },
    state: {
      type: Sequelize.TEXT,
    },
    skills: {
      type: Sequelize.ARRAY(Sequelize.TEXT),
      defaultValue: [],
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
    tableName: 'sellers',
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = sellers;
