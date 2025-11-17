const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Enrollment = sequelize.define('Enrollment', {
  // No specific attributes needed beyond the foreign keys defined in associations
  // id is automatically added as primary key
});

module.exports = Enrollment;