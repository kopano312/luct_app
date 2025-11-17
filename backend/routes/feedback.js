const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/auth');
const authorizeRoles = require('../middleware/authorization');
const { getFeedbackByReportId, addFeedback, updateFeedback, deleteFeedback } = require('../controllers/feedbackController');

// GET /api/feedback/report/:reportId - Get feedback for a specific report (Lecturer, PRL, PL view)
router.get('/report/:reportId', authenticateToken, getFeedbackByReportId);

// POST /api/feedback/report/:reportId - Add feedback to a specific report (PRL functionality)
router.post('/report/:reportId', authenticateToken, authorizeRoles('PRL'), addFeedback);

// PUT /api/feedback/:feedbackId - Update specific feedback (PRL functionality)
router.put('/:feedbackId', authenticateToken, authorizeRoles('PRL'), updateFeedback);

// DELETE /api/feedback/:feedbackId - Delete specific feedback (PL functionality)
router.delete('/:feedbackId', authenticateToken, authorizeRoles('PL'), deleteFeedback);

module.exports = router;