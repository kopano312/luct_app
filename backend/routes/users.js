// backend/routes/users.js
const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization'); // Import if needed for specific endpoints
const { getAllUsers } = require('../controllers/userController'); // Import the new controller function

// GET /api/users - Retrieve all users, optionally filtered by role (PL/PRL functionality)
// You might want to restrict this endpoint further based on roles
router.get('/', authenticateToken, authorizeRoles('PL', 'PRL'), getAllUsers); // Example: Only PL/PRL can list users

// Add other user routes here if needed (e.g., GET /:id, PUT /:id, DELETE /:id)
// router.get('/:id', authenticateToken, authorizeRoles('PL', 'PRL'), getUserById);
// router.put('/:id', authenticateToken, authorizeRoles('PL', 'PRL'), updateUser);
// router.delete('/:id', authenticateToken, authorizeRoles('PL'), deleteUser);

module.exports = router;