const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Lecture = sequelize.define('Lecture', {
  scheduled_date: {
    type: DataTypes.DATEONLY, // Stores date only (YYYY-MM-DD)
    allowNull: false,
  },
  scheduled_time: {
    type: DataTypes.TIME, // Stores time only (HH:MM:SS)
    allowNull: false,
  },
  venue: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  topic_taught: {
    type: DataTypes.TEXT, // TEXT allows longer content
    allowNull: true, // Could be optional initially
  },
  learning_outcomes: {
    type: DataTypes.TEXT, // TEXT allows longer content
    allowNull: true, // Could be optional initially
  },
  // class_id will be handled as an association
});

module.exports = Lecture;