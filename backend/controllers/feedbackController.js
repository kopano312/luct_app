const { ReportFeedback, AttendanceReport, User } = require('../models'); // Import models

// Get feedback for a specific report (PRL, PL, Lecturer view)
const getFeedbackByReportId = async (req, res) => {
  try {
    const reportId = req.params.reportId;
    const feedback = await ReportFeedback.findAll({
        where: { report_id: reportId },
        include: [
            {
                model: User, // PRL who gave feedback
                as: 'prl', // Use the alias
                attributes: ['id', 'first_name', 'last_name', 'username'],
            }
        ],
        order: [['created_at', 'ASC']] // Order feedback by time added
    });

    if (!feedback || feedback.length === 0) {
        // It's okay if there's no feedback yet
        return res.status(200).json({ message: 'No feedback found for this report.', feedback: [] });
    }

    res.status(200).json({ feedback });
  } catch (error) {
    console.error('Error fetching feedback by report ID:', error);
    res.status(500).json({ error: 'Failed to retrieve feedback for this report.' });
  }
};

// Add feedback to a specific report (PRL functionality)
const addFeedback = async (req, res) => {
  try {
    const feedbackByPrlId = req.user.userId; // Get the ID of the logged-in PRL from the token
    const reportId = req.params.reportId; // Get report ID from route parameters
    const { feedback_text } = req.body;

    // --- Validation (Basic Example) ---
    if (!feedback_text) {
      return res.status(400).json({ error: 'feedback_text is required.' });
    }

    // Check if the report exists
    const report = await AttendanceReport.findByPk(reportId);
    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    // Optional: Check if feedback already exists for this report by this PRL (usually only one feedback per report per PRL)
    // const existingFeedback = await ReportFeedback.findOne({ where: { report_id: reportId, feedback_by_prl_id: feedbackByPrlId } });
    // if (existingFeedback) {
    //   return res.status(409).json({ error: 'Feedback already exists for this report by this PRL.' });
    // }

    // Create the new feedback
    const newFeedback = await ReportFeedback.create({
      report_id: reportId,
      feedback_by_prl_id: feedbackByPrlId, // Use the ID from the token
      feedback_text,
    });

    // Fetch the created feedback with PRL details to return
    const fullFeedback = await ReportFeedback.findByPk(newFeedback.id, {
         include: [
            {
                model: User, // PRL who gave feedback
                as: 'prl', // Use the alias
                attributes: ['id', 'first_name', 'last_name', 'username'],
            }
        ],
    });

    res.status(201).json({ message: 'Feedback added successfully', feedback: fullFeedback });
  } catch (error) {
    console.error('Error adding feedback:', error);
    res.status(500).json({ error: 'Failed to add feedback.' });
  }
};

// Update feedback (PRL functionality)
const updateFeedback = async (req, res) => {
  try {
    const feedbackId = req.params.feedbackId;
    const feedbackByPrlId = req.user.userId; // Get the ID of the logged-in PRL
    const { feedback_text } = req.body;

     // --- Validation (Basic Example) ---
     if (!feedback_text) {
      return res.status(400).json({ error: 'feedback_text is required.' });
    }

    // Find the feedback to update
    const feedback = await ReportFeedback.findByPk(feedbackId);

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }

    // Check if the logged-in user is the one who created the feedback
    if (feedback.feedback_by_prl_id !== feedbackByPrlId) {
        return res.status(403).json({ error: 'Access denied. You can only update your own feedback.' });
    }

    // Update the feedback text
    await feedback.update({
      feedback_text: feedback_text,
    });

    res.status(200).json({ message: 'Feedback updated successfully', feedback });
  } catch (error) {
    console.error('Error updating feedback:', error);
    res.status(500).json({ error: 'Failed to update feedback.' });
  }
};

// Delete feedback (PRL/PL functionality - requires role check in route)
const deleteFeedback = async (req, res) => {
  try {
    const feedbackId = req.params.feedbackId;

    // Find the feedback to delete
    const feedback = await ReportFeedback.findByPk(feedbackId);

    if (!feedback) {
      return res.status(404).json({ error: 'Feedback not found.' });
    }

    // Delete the feedback
    await feedback.destroy();

    res.status(200).json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    console.error('Error deleting feedback:', error);
    res.status(500).json({ error: 'Failed to delete feedback.' });
  }
};


module.exports = {
  getFeedbackByReportId,
  addFeedback,
  updateFeedback,
  deleteFeedback,
};