// backend/controllers/ratingController.js
const { Rating, User, Class, Enrollment } = require('../models'); // Import Enrollment to check if student is enrolled

const createRating = async (req, res) => {
  try {
    const studentId = req.user.userId; // The logged-in student
    const { lecturer_id, class_id, rating, comment } = req.body;

    // --- Validation ---
    if (!lecturer_id || !class_id || rating === undefined) {
      return res.status(400).json({ error: 'lecturer_id, class_id, and rating are required.' });
    }
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }

    // --- Security & Validation ---
    // 1. Verify the student is enrolled in the specified class
    const enrollment = await Enrollment.findOne({
      where: { student_id: studentId, class_id: class_id }
    });
    if (!enrollment) {
      return res.status(403).json({ error: 'You are not enrolled in this class.' });
    }

    // 2. Verify the lecturer_id is actually assigned to the class
    const classInstance = await Class.findByPk(class_id, {
      attributes: ['lecturer_id']
    });
    if (!classInstance || classInstance.lecturer_id !== lecturer_id) {
      return res.status(403).json({ error: 'The specified lecturer is not assigned to this class.' });
    }

    // 3. Check if a rating already exists for this student/lecturer/class combo
    const existingRating = await Rating.findOne({
      where: { student_id: studentId, lecturer_id, class_id }
    });
    if (existingRating) {
      return res.status(409).json({ error: 'You have already rated this lecturer for this class.' });
    }

    // 4. Verify the lecturer exists
    const lecturer = await User.findByPk(lecturer_id, {
      attributes: ['id', 'role_id']
    });
    if (!lecturer) {
      return res.status(404).json({ error: 'Lecturer not found.' });
    }
    // Optional: Ensure the user is actually a lecturer
    // const lecturerRole = await Role.findByPk(lecturer.role_id);
    // if (lecturerRole.role_name !== 'Lecturer') {
    //   return res.status(400).json({ error: 'Invalid lecturer.' });
    // }

    // Create the new rating
    const newRating = await Rating.create({
      student_id: studentId,
      lecturer_id,
      class_id,
      rating,
      comment: comment || null,
    });

    res.status(201).json({ message: 'Rating submitted successfully', rating: newRating });
  } catch (error) {
    console.error('Error submitting rating:', error);
    res.status(500).json({ error: 'Failed to submit rating.' });
  }
};

const getRatingsByLecturer = async (req, res) => {
  try {
    const lecturerId = req.params.lecturerId;
    const ratings = await Rating.findAll({
      where: { lecturer_id: lecturerId },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'first_name', 'last_name', 'username']
        },
        {
          model: Class,
          as: 'class',
          attributes: ['id', 'name']
        }
      ],
      order: [['created_at', 'DESC']] // Order by when the rating was given
    });
    res.status(200).json(ratings);
  } catch (error) {
    console.error('Error fetching ratings for lecturer:', error);
    res.status(500).json({ error: 'Failed to retrieve ratings.' });
  }
};

const getRatingsByClass = async (req, res) => {
  try {
    const classId = req.params.classId;
    const ratings = await Rating.findAll({
      where: { class_id: classId },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'first_name', 'last_name', 'username']
        },
        {
          model: User,
          as: 'lecturer',
          attributes: ['id', 'first_name', 'last_name', 'username']
        }
      ],
      order: [['created_at', 'DESC']] // Order by when the rating was given
    });
    res.status(200).json(ratings);
  } catch (error) {
    console.error('Error fetching ratings for class:', error);
    res.status(500).json({ error: 'Failed to retrieve ratings.' });
  }
};

const getMyRatings = async (req, res) => {
  try {
    const studentId = req.user.userId; // The logged-in student
    const ratings = await Rating.findAll({
      where: { student_id: studentId },
      include: [
        {
          model: User,
          as: 'lecturer',
          attributes: ['id', 'first_name', 'last_name', 'username']
        },
        {
          model: Class,
          as: 'class',
          attributes: ['id', 'name']
        }
      ],
      order: [['created_at', 'DESC']] // Order by when the rating was given
    });
    res.status(200).json(ratings);
  } catch (error) {
    console.error('Error fetching my ratings:', error);
    res.status(500).json({ error: 'Failed to retrieve your ratings.' });
  }
};

module.exports = {
  createRating,
  getRatingsByLecturer,
  getRatingsByClass,
  getMyRatings
};