const { Course, Faculty } = require('../models'); // Import Course and Faculty models

const getAllCourses = async (req, res) => {
  try {
    // Get all courses, including their associated faculty details
    const courses = await Course.findAll({
      include: [
        {
          model: Faculty,
          attributes: ['id', 'name'], // Only select necessary fields from Faculty
        },
      ],
    });
    res.status(200).json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to retrieve courses.' });
  }
};

const getCourseById = async (req, res) => {
  try {
    const courseId = req.params.id;
    // Find a specific course by its ID, including its associated faculty details
    const course = await Course.findByPk(courseId, {
      include: [
        {
          model: Faculty,
          attributes: ['id', 'name'], // Only select necessary fields from Faculty
        },
      ],
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    res.status(200).json(course);
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ error: 'Failed to retrieve course.' });
  }
};

const createCourse = async (req, res) => {
  try {
    const { name, code, faculty_id } = req.body;

    // --- Validation (Basic Example) ---
    if (!name || !code || !faculty_id) {
      return res.status(400).json({ error: 'Name, code, and faculty_id are required.' });
    }

    // Optional: Check if faculty exists
    const faculty = await Faculty.findByPk(faculty_id);
    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found.' });
    }

    // Optional: Check if course code already exists
    const existingCourse = await Course.findOne({ where: { code } });
    if (existingCourse) {
      return res.status(409).json({ error: 'Course code already exists.' });
    }

    // Create the new course
    const newCourse = await Course.create({
      name,
      code,
      faculty_id,
    });

    res.status(201).json({ message: 'Course created successfully', course: newCourse });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Failed to create course.' });
  }
};

const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const { name, code, faculty_id } = req.body; // Include other fields you want to update

    // Find the course to update
    const course = await Course.findByPk(courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    // Optional: Check if the new code conflicts with another course (excluding itself)
    if (code && code !== course.code) {
        const existingCourseWithNewCode = await Course.findOne({ where: { code } });
        if (existingCourseWithNewCode && existingCourseWithNewCode.id !== parseInt(courseId)) {
            return res.status(409).json({ error: 'New course code already exists.' });
        }
    }

    // Optional: Check if faculty exists if faculty_id is being updated
    if (faculty_id) {
        const faculty = await Faculty.findByPk(faculty_id);
        if (!faculty) {
            return res.status(404).json({ error: 'Faculty not found.' });
        }
    }

    // Update the course fields
    await course.update({
      name: name || course.name,
      code: code || course.code,
      faculty_id: faculty_id || course.faculty_id,
    });

    res.status(200).json({ message: 'Course updated successfully', course });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Failed to update course.' });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;

    // Find the course to delete
    const course = await Course.findByPk(courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    // Delete the course
    await course.destroy();

    res.status(200).json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Failed to delete course.' });
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
};