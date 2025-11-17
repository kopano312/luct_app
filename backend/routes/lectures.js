const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization'); // Import if needed for specific routes
const { getAllLectures, getLectureById, createLecture, updateLecture, deleteLecture, getLecturesByLecturer } = require('../controllers/lectureController');

router.get('/', authenticateToken, getAllLectures);
router.get('/:id', authenticateToken, getLectureById);
router.post('/', authenticateToken, authorizeRoles('Lecturer', 'PL'), createLecture); // Lecturer or PL creates
router.put('/:id', authenticateToken, authorizeRoles('Lecturer', 'PL'), updateLecture); // Lecturer or PL updates
router.delete('/:id', authenticateToken, authorizeRoles('Lecturer', 'PL'), deleteLecture); // Lecturer or PL deletes

// New route for lecturers to get lectures for their assigned classes
router.get('/by-lecturer/:lecturerId', authenticateToken, getLecturesByLecturer); // This will be filtered by req.user.userId in the controller

module.exports = router;