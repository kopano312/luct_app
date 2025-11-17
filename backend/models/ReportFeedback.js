const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ReportFeedback = sequelize.define('ReportFeedback', {
  feedback_text: {
    type: DataTypes.TEXT, // TEXT allows longer content
    allowNull: false, // Feedback text is required when provided
  },
  // report_id and feedback_by_prl_id will be handled as associations
});

module.exports = ReportFeedback;