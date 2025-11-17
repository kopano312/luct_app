// backend/controllers/reportController.js
const { AttendanceReport, Lecture, Class, User, Course, ReportFeedback } = require('../models');

const getAllReports = async (req, res) => {
  try {
    // Get all reports, including details of the lecture, class, and reporting lecturer
    // This endpoint is likely for PRL/PL to view all reports
    const reports = await AttendanceReport.findAll({
      include: [
        {
          model: Lecture,
          attributes: ['id', 'scheduled_date', 'scheduled_time', 'venue', 'topic_taught', 'learning_outcomes'],
          include: [
            {
              model: Class,
              attributes: ['id', 'name', 'semester'],
              include: [
                {
                  model: Course,
                  attributes: ['id', 'name', 'code'],
                }
              ]
            }
          ]
        },
        {
          model: User, // Reporting Lecturer
          as: 'reportingLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
        // Optionally include feedback if needed here or in a separate endpoint
        // {
        //   model: ReportFeedback,
        //   as: 'feedback',
        //   attributes: ['id', 'feedback_text', 'created_at'],
        //   include: [
        //     {
        //       model: User, // PRL who gave feedback
        //       as: 'prl',
        //       attributes: ['id', 'first_name', 'last_name', 'username'],
        //     }
        //   ]
        // }
      ],
      // CHANGE THIS LINE:
      // order: [['created_at', 'DESC']] // Old: Snake case, likely incorrect
      order: [['createdAt', 'DESC']] // New: Camel case, matching Sequelize default
    });
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    res.status(500).json({ error: 'Failed to retrieve reports.' });
  }
};

const getReportById = async (req, res) => {
  try {
    const reportId = req.params.id;
    // Find a specific report by its ID, including associated details
    const report = await AttendanceReport.findByPk(reportId, {
      include: [
        {
          model: Lecture,
          attributes: ['id', 'scheduled_date', 'scheduled_time', 'venue', 'topic_taught', 'learning_outcomes'],
          include: [
            {
              model: Class,
              attributes: ['id', 'name', 'semester', 'total_registered_students'], // Include total registered
              include: [
                {
                  model: Course,
                  attributes: ['id', 'name', 'code'],
                }
              ]
            }
          ]
        },
        {
          model: User, // Reporting Lecturer
          as: 'reportingLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
         // Include feedback associated with this report (assuming ReportFeedback model exists)
        {
          model: ReportFeedback,
          as: 'feedback', // Use the alias defined in ReportFeedback model's association to AttendanceReport
          attributes: ['id', 'feedback_text', 'created_at'],
          include: [
            {
              model: User, // PRL who gave feedback
              as: 'prl', // Use the alias defined in ReportFeedback model's association to User
              attributes: ['id', 'first_name', 'last_name', 'username'],
            }
          ]
        }
      ],
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found.' });
    }

    res.status(200).json(report);
  } catch (error) {
    console.error('Error fetching report:', error);
    res.status(500).json({ error: 'Failed to retrieve report.' });
  }
};

const createReport = async (req, res) => {
  try {
    const reportingLecturerId = req.user.userId; // Get the ID of the logged-in lecturer from the token
    const { lecture_id, week_of_reporting, actual_students_present, recommendations } = req.body;

    // --- Validation (Basic Example) ---
    if (lecture_id === undefined || week_of_reporting === undefined || actual_students_present === undefined) {
      return res.status(400).json({ error: 'lecture_id, week_of_reporting, and actual_students_present are required.' });
    }

    // Check if the lecture exists
    const lecture = await Lecture.findByPk(lecture_id, {
        include: [
            {
                model: Class,
                attributes: ['id', 'lecturer_id', 'total_registered_students'], // Need class to check lecturer assignment and total students
            }
        ]
    });
    if (!lecture) {
      return res.status(404).json({ error: 'Lecture not found.' });
    }

    // Optional: Verify that the logged-in user is the lecturer assigned to this class or is a PL/PRL (requires role check)
    // For now, assume only the assigned lecturer can report, or anyone with 'Lecturer' role can report for any class they know the ID of.
    // A stricter check would be: if (lecture.Class.lecturer_id !== reportingLecturerId) { ... }

    // Optional: Check if a report already exists for this lecture and week (prevent duplicate reports for the same session/week)
    // This depends on how strictly "week_of_reporting" is enforced vs the lecture's scheduled date.
    // const existingReport = await AttendanceReport.findOne({ where: { lecture_id, week_of_reporting } });
    // if (existingReport) {
    //   return res.status(409).json({ error: 'A report already exists for this lecture for the specified week.' });
    // }

    // Create the new report
    const newReport = await AttendanceReport.create({
      lecture_id,
      reporting_lecturer_id: reportingLecturerId, // Use the ID from the token
      week_of_reporting,
      actual_students_present,
      recommendations: recommendations || null,
    });

    // Fetch the created report with associated data to return
    const fullReport = await AttendanceReport.findByPk(newReport.id, {
         include: [
        {
          model: Lecture,
          attributes: ['id', 'scheduled_date', 'scheduled_time', 'venue', 'topic_taught', 'learning_outcomes'],
          include: [
            {
              model: Class,
              attributes: ['id', 'name', 'semester', 'total_registered_students'],
              include: [
                {
                  model: Course,
                  attributes: ['id', 'name', 'code'],
                }
              ]
            }
          ]
        },
        {
          model: User, // Reporting Lecturer
          as: 'reportingLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        }
      ],
    });

    res.status(201).json({ message: 'Report submitted successfully', report: fullReport });
  } catch (error) {
    console.error('Error submitting report:', error);
    res.status(500).json({ error: 'Failed to submit report.' });
  }
};

// Update and Delete for reports might be limited (e.g., only within a time window, or by PL/PRL)
// For now, let's assume only PL/PRL can delete, and updates might be restricted.
// const updateReport = async (req, res) => { ... } // Implement if needed with strict checks
// const deleteReport = async (req, res) => { ... } // Implement if needed, likely restricted

// Get reports by a specific lecturer (for lecturer's own view)
const getReportsByLecturer = async (req, res) => {
  try {
    const reportingLecturerId = req.user.userId; // Get the ID of the logged-in lecturer
    const reports = await AttendanceReport.findAll({
      where: { reporting_lecturer_id: reportingLecturerId },
      include: [
        {
          model: Lecture,
          attributes: ['id', 'scheduled_date', 'scheduled_time', 'venue', 'topic_taught', 'learning_outcomes'],
          include: [
            {
              model: Class,
              attributes: ['id', 'name', 'semester'],
              include: [
                {
                  model: Course,
                  attributes: ['id', 'name', 'code'],
                }
              ]
            }
          ]
        },
        {
          model: User, // Reporting Lecturer (should be the same as req.user.userId)
          as: 'reportingLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        }
      ],
      // CHANGE THIS LINE:
      // order: [['created_at', 'DESC']] // Old: Snake case, likely incorrect
      order: [['createdAt', 'DESC']] // New: Camel case, matching Sequelize default
    });
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports by lecturer:', error);
    res.status(500).json({ error: 'Failed to retrieve reports for this lecturer.' });
  }
};

// Get reports for a specific class (for PRL/PL view)
const getReportsByClass = async (req, res) => {
  try {
    const classId = req.params.classId; // Get class ID from route parameters
    const reports = await AttendanceReport.findAll({
      include: [
        {
          model: Lecture,
          attributes: ['id', 'scheduled_date', 'scheduled_time', 'venue', 'topic_taught', 'learning_outcomes'],
          where: { class_id: classId }, // Filter lectures by class ID
          include: [
            {
              model: Class,
              attributes: ['id', 'name', 'semester'],
              include: [
                {
                  model: Course,
                  attributes: ['id', 'name', 'code'],
                }
              ]
            }
          ]
        },
        {
          model: User, // Reporting Lecturer
          as: 'reportingLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        }
      ],
      order: [['Lecture.scheduled_date', 'DESC'], ['Lecture.scheduled_time', 'DESC']] // Order by lecture date/time
    });
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching reports by class:', error);
    res.status(500).json({ error: 'Failed to retrieve reports for this class.' });
  }
};


module.exports = {
  getAllReports,
  getReportById,
  createReport,
  getReportsByLecturer,
  getReportsByClass,
  // updateReport, // Add if needed later
  // deleteReport, // Add if needed later
};