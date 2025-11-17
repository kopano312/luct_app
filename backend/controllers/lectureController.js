// src/controllers/lectureController.js
const { Lecture, Class, User, Course } = require('../models'); // Add Course here
const { Op } = require('sequelize'); // Import Op if used elsewhere in the file

const getAllLectures = async (req, res) => {
  try {
    const lectures = await Lecture.findAll({
      include: [
        {
          model: Class,
          attributes: ['id', 'name', 'semester'],
          include: [
             {
                model: Course, // Course model is now available
                attributes: ['id', 'name', 'code'],
             }
          ]
        },
      ],
    });
    res.status(200).json(lectures);
  } catch (error) {
    console.error('Error fetching lectures:', error);
    res.status(500).json({ error: 'Failed to retrieve lectures.' });
  }
};

const getLectureById = async (req, res) => {
  try {
    const lectureId = req.params.id;
    const lecture = await Lecture.findByPk(lectureId, {
      include: [
        {
          model: Class,
          attributes: ['id', 'name', 'semester'],
          include: [
             {
                model: Course, // Course model is now available
                attributes: ['id', 'name', 'code'],
             }
          ]
        },
      ],
    });

    if (!lecture) {
      return res.status(404).json({ error: 'Lecture not found.' });
    }

    res.status(200).json(lecture);
  } catch (error) {
    console.error('Error fetching lecture:', error);
    res.status(500).json({ error: 'Failed to retrieve lecture.' });
  }
};

const createLecture = async (req, res) => {
  try {
    const { class_id, scheduled_date, scheduled_time, venue, topic_taught, learning_outcomes } = req.body;

    if (!class_id || !scheduled_date || !scheduled_time || !venue) {
      return res.status(400).json({ error: 'class_id, scheduled_date, scheduled_time, and venue are required.' });
    }

    const classInstance = await Class.findByPk(class_id);
    if (!classInstance) {
      return res.status(404).json({ error: 'Class not found.' });
    }

    const newLecture = await Lecture.create({
      class_id,
      scheduled_date,
      scheduled_time,
      venue,
      topic_taught: topic_taught || null,
      learning_outcomes: learning_outcomes || null,
    });

    res.status(201).json({ message: 'Lecture created successfully', lecture: newLecture });
  } catch (error) {
    console.error('Error creating lecture:', error);
    res.status(500).json({ error: 'Failed to create lecture.' });
  }
};

const updateLecture = async (req, res) => {
  try {
    const lectureId = req.params.id;
    const { class_id, scheduled_date, scheduled_time, venue, topic_taught, learning_outcomes } = req.body;

    const lecture = await Lecture.findByPk(lectureId);

    if (!lecture) {
      return res.status(404).json({ error: 'Lecture not found.' });
    }

    if (class_id && class_id !== lecture.class_id) {
        const classInstance = await Class.findByPk(class_id);
        if (!classInstance) {
            return res.status(404).json({ error: 'Class not found.' });
        }
    }

    await lecture.update({
      class_id: class_id || lecture.class_id,
      scheduled_date: scheduled_date || lecture.scheduled_date,
      scheduled_time: scheduled_time || lecture.scheduled_time,
      venue: venue || lecture.venue,
      topic_taught: topic_taught !== undefined ? topic_taught : lecture.topic_taught,
      learning_outcomes: learning_outcomes !== undefined ? learning_outcomes : lecture.learning_outcomes,
    });

    res.status(200).json({ message: 'Lecture updated successfully', lecture });
  } catch (error) {
    console.error('Error updating lecture:', error);
    res.status(500).json({ error: 'Failed to update lecture.' });
  }
};

const deleteLecture = async (req, res) => {
  try {
    const lectureId = req.params.id;

    const lecture = await Lecture.findByPk(lectureId);

    if (!lecture) {
      return res.status(404).json({ error: 'Lecture not found.' });
    }

    await lecture.destroy();

    res.status(200).json({ message: 'Lecture deleted successfully' });
  } catch (error) {
    console.error('Error deleting lecture:', error);
    res.status(500).json({ error: 'Failed to delete lecture.' });
  }
};

// New function to get lectures by the logged-in lecturer
const getLecturesByLecturer = async (req, res) => {
  try {
    const lecturerId = req.user.userId; // Get ID from token

    // First, get the classes assigned to the lecturer
    const assignedClasses = await Class.findAll({
        where: { lecturer_id: lecturerId },
        attributes: ['id'] // Only need the IDs
    });

    const classIds = assignedClasses.map(c => c.id);

    if (classIds.length === 0) {
        // If lecturer has no assigned classes, return empty array
        return res.status(200).json([]);
    }

    // Then, get lectures for those classes
    const lectures = await Lecture.findAll({
      where: { class_id: { [Op.in]: classIds } }, // Filter lectures by class IDs
      include: [
        {
          model: Class,
          attributes: ['id', 'name', 'semester'],
          include: [
             {
                model: Course, // Course model is now available
                attributes: ['id', 'name', 'code'],
             }
          ]
        },
      ],
    });

    res.status(200).json(lectures);
  } catch (error) {
    console.error('Error fetching lectures by lecturer:', error);
    res.status(500).json({ error: 'Failed to retrieve lectures for this lecturer.' });
  }
};

module.exports = {
  getAllLectures,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture,
  getLecturesByLecturer, // Export the new function
};