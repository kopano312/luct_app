const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Class = sequelize.define('Class', {
  name: {
    type: DataTypes.STRING,
    allowNull: false, // e.g., 'SWE101-A-2025S1'
  },
  semester: {
    type: DataTypes.STRING,
    allowNull: false, // e.g., '2025S1'
  },
  total_registered_students: {
    type: DataTypes.INTEGER,
    allowNull: true, // Can be null initially, maybe calculated later or entered by PL/PRL
  },
  // course_id and lecturer_id will be handled as associations
});

module.exports = Class;