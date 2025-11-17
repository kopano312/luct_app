const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AttendanceReport = sequelize.define('AttendanceReport', {
  week_of_reporting: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  actual_students_present: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  recommendations: {
    type: DataTypes.TEXT, // TEXT allows longer content
    allowNull: true, // Recommendations might be optional
  },
  // lecture_id and reporting_lecturer_id will be handled as associations
});

module.exports = AttendanceReport;