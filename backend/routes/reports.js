const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { getAllReports, getReportById, createReport, getReportsByLecturer, getReportsByClass } = require('../controllers/reportController');

// GET /api/reports - Retrieve all reports (PRL, PL view)
router.get('/', authenticateToken, authorizeRoles('PRL', 'PL'), getAllReports);

// GET /api/reports/:id - Retrieve a specific report by ID (Lecturer, PRL, PL view)
router.get('/:id', authenticateToken, getReportById);

// POST /api/reports - Submit a new attendance report (Lecturer functionality)
router.post('/', authenticateToken, authorizeRoles('Lecturer'), createReport);

// GET /api/reports/lecturer/me - Get reports submitted by the logged-in lecturer (Lecturer view)
router.get('/lecturer/me', authenticateToken, authorizeRoles('Lecturer'), getReportsByLecturer);

// GET /api/reports/class/:classId - Get reports for a specific class (PRL, PL view)
router.get('/class/:classId', authenticateToken, authorizeRoles('PRL', 'PL'), getReportsByClass);

// PUT /api/reports/:id - Update a report (if needed, likely restricted)
// router.put('/:id', authenticateToken, authorizeRoles('Lecturer', 'PL'), updateReport); // Example

// DELETE /api/reports/:id - Delete a report (if needed, likely restricted to PL)
// router.delete('/:id', authenticateToken, authorizeRoles('PL'), deleteReport); // Example

module.exports = router;