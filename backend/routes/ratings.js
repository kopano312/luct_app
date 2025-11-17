// backend/routes/ratings.js
const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { createRating, getRatingsByLecturer, getRatingsByClass, getMyRatings } = require('../controllers/ratingController');

// POST /api/ratings - Submit a new rating (Student functionality)
router.post('/', authenticateToken, authorizeRoles('Student'), createRating);

// GET /api/ratings/lecturer/:lecturerId - Get all ratings for a specific lecturer (PRL, PL, Lecturer, Student view)
router.get('/lecturer/:lecturerId', authenticateToken, getRatingsByLecturer);

// GET /api/ratings/class/:classId - Get all ratings for a specific class (PRL, PL, Lecturer, Student view)
router.get('/class/:classId', authenticateToken, getRatingsByClass);

// GET /api/ratings/me - Get all ratings submitted by the logged-in student (Student functionality)
router.get('/me', authenticateToken, authorizeRoles('Student'), getMyRatings);

module.exports = router;