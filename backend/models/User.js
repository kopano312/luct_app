const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  username: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true,
    },
  },
  password_hash: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  first_name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  last_name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  // Explicitly define the foreign key field
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: false, // User must have a role
    references: {
      model: 'Roles', // 'Roles' is the table name, not the model name (usually PascalCase -> plural Snake_Case)
      key: 'id',
    },
    // onDelete: 'RESTRICT', // Or 'CASCADE' depending on your business logic, but SET NULL conflicts with allowNull: false
    // onUpdate: 'CASCADE',  // This is often the default
  },
});

module.exports = User;