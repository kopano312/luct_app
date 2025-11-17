const { Sequelize } = require('sequelize');
require('dotenv').config(); // Load variables from .env

const sequelize = new Sequelize(
  process.env.DB_NAME,      // Database name
  process.env.DB_USER,      // Username
  process.env.DB_PASSWORD,  // Password
  {
    host: process.env.DB_HOST, // e.g., 'localhost'
    dialect: 'mysql',      // Use 'mysql' for MySQL
    // Optional: Add logging (set to console.log to see SQL queries, or false to disable)
    logging: false,
    // Optional: Define pool settings
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

module.exports = sequelize;