const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { getAllFaculties, getFacultyById, createFaculty, updateFaculty, deleteFaculty } = require('../controllers/facultyController');

// GET /api/faculties - Retrieve all faculties (Authenticated users)
router.get('/', authenticateToken, getAllFaculties);

// GET /api/faculties/:id - Retrieve a specific faculty by ID (Authenticated users)
router.get('/:id', authenticateToken, getFacultyById);

// POST /api/faculties - Create a new faculty (PL functionality)
router.post('/', authenticateToken, authorizeRoles('PL'), createFaculty);

// PUT /api/faculties/:id - Update a specific faculty by ID (PL functionality)
router.put('/:id', authenticateToken, authorizeRoles('PL'), updateFaculty);

// DELETE /api/faculties/:id - Delete a specific faculty by ID (PL functionality)
router.delete('/:id', authenticateToken, authorizeRoles('PL'), deleteFaculty);

module.exports = router;