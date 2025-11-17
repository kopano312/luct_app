const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization'); // Import if needed for specific routes
const { getAllClasses, getClassById, createClass, updateClass, deleteClass, getClassesByLecturer } = require('../controllers/classController');

router.get('/', authenticateToken, getAllClasses);
router.get('/:id', authenticateToken, getClassById);
router.post('/', authenticateToken, authorizeRoles('PL'), createClass); // PL creates
router.put('/:id', authenticateToken, authorizeRoles('PL'), updateClass); // PL updates
router.delete('/:id', authenticateToken, authorizeRoles('PL'), deleteClass); // PL deletes

// New route for lecturers to get their assigned classes
router.get('/by-lecturer/:lecturerId', authenticateToken, getClassesByLecturer); // This will be filtered by req.user.userId in the controller

module.exports = router;