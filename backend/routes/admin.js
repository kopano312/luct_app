const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { createUser } = require('../controllers/adminController');

// POST /api/admin/users - Create a new user (PL functionality only)
router.post('/users', authenticateToken, authorizeRoles('PL'), createUser);

// Add other admin routes here later if needed
// router.put('/users/:id/role', authenticateToken, authorizeRoles('PL'), updateUserRole);
// router.delete('/users/:id', authenticateToken, authorizeRoles('PL'), deleteUser);

module.exports = router;