const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth'); // Import the auth middleware
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');

// GET /api/courses - Retrieve all courses (Authenticated users)
router.get('/', authenticateToken, getAllCourses);

// GET /api/courses/:id - Retrieve a specific course by ID (Authenticated users)
router.get('/:id', authenticateToken, getCourseById);

// POST /api/courses - Create a new course (PL functionality - we'll add role check later)
router.post('/', authenticateToken, createCourse);

// PUT /api/courses/:id - Update a specific course by ID (PL functionality - we'll add role check later)
router.put('/:id', authenticateToken, updateCourse);

// DELETE /api/courses/:id - Delete a specific course by ID (PL functionality - we'll add role check later)
router.delete('/:id', authenticateToken, deleteCourse);

module.exports = router;