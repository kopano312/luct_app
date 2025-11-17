const { Class, Course, User } = require('../models');

const getAllClasses = async (req, res) => {
  try {
    const classes = await Class.findAll({
      include: [
        {
          model: Course,
          attributes: ['id', 'name', 'code'],
        },
        {
          model: User,
          as: 'assignedLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
      ],
    });
    res.status(200).json(classes);
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.status(500).json({ error: 'Failed to retrieve classes.' });
  }
};

const getClassById = async (req, res) => {
  try {
    const classId = req.params.id;
    const classInstance = await Class.findByPk(classId, {
      include: [
        {
          model: Course,
          attributes: ['id', 'name', 'code'],
        },
        {
          model: User,
          as: 'assignedLecturer',
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
      ],
    });

    if (!classInstance) {
      return res.status(404).json({ error: 'Class not found.' });
    }

    res.status(200).json(classInstance);
  } catch (error) {
    console.error('Error fetching class:', error);
    res.status(500).json({ error: 'Failed to retrieve class.' });
  }
};

const createClass = async (req, res) => {
  try {
    const { name, course_id, semester, total_registered_students, lecturer_id } = req.body;

    if (!name || !course_id || !semester) {
      return res.status(400).json({ error: 'Name, course_id, and semester are required.' });
    }

    const course = await Course.findByPk(course_id);
    if (!course) {
      return res.status(404).json({ error: 'Course not found.' });
    }

    if (lecturer_id) {
      const lecturer = await User.findByPk(lecturer_id);
      if (!lecturer) {
        return res.status(404).json({ error: 'Lecturer not found.' });
      }
    }

    const newClass = await Class.create({
      name,
      course_id,
      semester,
      total_registered_students: total_registered_students || null,
      lecturer_id: lecturer_id || null,
    });

    res.status(201).json({ message: 'Class created successfully', class: newClass });
  } catch (error) {
    console.error('Error creating class:', error);
    res.status(500).json({ error: 'Failed to create class.' });
  }
};

const updateClass = async (req, res) => {
  try {
    const classId = req.params.id;
    const { name, course_id, semester, total_registered_students, lecturer_id } = req.body;

    const classInstance = await Class.findByPk(classId);

    if (!classInstance) {
      return res.status(404).json({ error: 'Class not found.' });
    }

    if (course_id && course_id !== classInstance.course_id) {
        const course = await Course.findByPk(course_id);
        if (!course) {
            return res.status(404).json({ error: 'Course not found.' });
        }
    }

    if (lecturer_id && lecturer_id !== classInstance.lecturer_id) {
        const lecturer = await User.findByPk(lecturer_id);
        if (!lecturer) {
            return res.status(404).json({ error: 'Lecturer not found.' });
        }
    }

    await classInstance.update({
      name: name || classInstance.name,
      course_id: course_id || classInstance.course_id,
      semester: semester || classInstance.semester,
      total_registered_students: total_registered_students !== undefined ? total_registered_students : classInstance.total_registered_students,
      lecturer_id: lecturer_id !== undefined ? lecturer_id : classInstance.lecturer_id,
    });

    res.status(200).json({ message: 'Class updated successfully', class: classInstance });
  } catch (error) {
    console.error('Error updating class:', error);
    res.status(500).json({ error: 'Failed to update class.' });
  }
};

const deleteClass = async (req, res) => {
  try {
    const classId = req.params.id;

    const classInstance = await Class.findByPk(classId);

    if (!classInstance) {
      return res.status(404).json({ error: 'Class not found.' });
    }

    await classInstance.destroy();

    res.status(200).json({ message: 'Class deleted successfully' });
  } catch (error) {
    console.error('Error deleting class:', error);
    res.status(500).json({ error: 'Failed to delete class.' });
  }
};

// New function to get classes by the logged-in lecturer
const getClassesByLecturer = async (req, res) => {
  try {
    const lecturerId = req.user.userId; // Get ID from token

    const classes = await Class.findAll({
      where: { lecturer_id: lecturerId }, // Filter by assigned lecturer
      include: [
        {
          model: Course,
          attributes: ['id', 'name', 'code'],
        },
        {
          model: User,
          as: 'assignedLecturer', // This will be the logged-in user
          attributes: ['id', 'first_name', 'last_name', 'username'],
        },
      ],
    });

    res.status(200).json(classes);
  } catch (error) {
    console.error('Error fetching classes by lecturer:', error);
    res.status(500).json({ error: 'Failed to retrieve classes for this lecturer.' });
  }
};

module.exports = {
  getAllClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
  getClassesByLecturer, // Export the new function
};