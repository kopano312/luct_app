const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { enrollStudent, unenrollStudent, getStudentsByClass, getClassesByStudent } = require('../controllers/enrollmentController');

// POST /api/enrollment - Enroll a student in a class (PL functionality)
router.post('/', authenticateToken, authorizeRoles('PL'), enrollStudent);

// DELETE /api/enrollment/:enrollmentId - Remove a student from a class (PL functionality)
router.delete('/:enrollmentId', authenticateToken, authorizeRoles('PL'), unenrollStudent);

// GET /api/enrollment/class/:classId - Get students enrolled in a specific class (Lecturer, PRL, PL view)
router.get('/class/:classId', authenticateToken, authorizeRoles('Lecturer', 'PRL', 'PL'), getStudentsByClass);

// GET /api/enrollment/student/me - Get classes the logged-in student is enrolled in (Student view)
router.get('/student/me', authenticateToken, authorizeRoles('Student'), getClassesByStudent);

module.exports = router;