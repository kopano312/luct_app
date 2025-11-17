const { Enrollment, User, Class } = require('../models');

const enrollStudent = async (req, res) => {
  try {
    const { student_id, class_id } = req.body;

    if (!student_id || !class_id) {
      return res.status(400).json({ error: 'student_id and class_id are required.' });
    }

    const student = await User.findByPk(student_id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found.' });
    }

    const classInstance = await Class.findByPk(class_id);
    if (!classInstance) {
      return res.status(404).json({ error: 'Class not found.' });
    }

    const existingEnrollment = await Enrollment.findOne({ where: { student_id, class_id } });
    if (existingEnrollment) {
      return res.status(409).json({ error: 'Student is already enrolled in this class.' });
    }

    const newEnrollment = await Enrollment.create({ student_id, class_id });
    res.status(201).json({ message: 'Student enrolled successfully', enrollment: newEnrollment });
  } catch (error) {
    console.error('Error enrolling student:', error);
    res.status(500).json({ error: 'Failed to enroll student.' });
  }
};

const unenrollStudent = async (req, res) => {
  try {
    const enrollmentId = req.params.enrollmentId;

    const enrollment = await Enrollment.findByPk(enrollmentId);

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment record not found.' });
    }

    await enrollment.destroy();
    res.status(200).json({ message: 'Student unenrolled successfully' });
  } catch (error) {
    console.error('Error unenrolling student:', error);
    res.status(500).json({ error: 'Failed to unenroll student.' });
  }
};

const getStudentsByClass = async (req, res) => {
  try {
    const classId = req.params.classId;
    const enrollments = await Enrollment.findAll({
      where: { class_id: classId },
      include: [
        {
          model: User,
          as: 'student',
          attributes: ['id', 'first_name', 'last_name', 'username', 'email'],
        }
      ],
      order: [['User.last_name', 'ASC'], ['User.first_name', 'ASC']]
    });
    res.status(200).json(enrollments);
  } catch (error) {
    console.error('Error fetching students by class:', error);
    res.status(500).json({ error: 'Failed to retrieve students for this class.' });
  }
};

const getClassesByStudent = async (req, res) => {
  try {
    const studentId = req.user.userId; // Get the ID of the logged-in student

    const enrollments = await Enrollment.findAll({
      where: { student_id: studentId },
      include: [
        {
          model: Class,
          as: 'class',
          attributes: ['id', 'name', 'semester'],
          include: [
            {
                model: Course,
                attributes: ['id', 'name', 'code'],
            },
             {
                model: User,
                as: 'assignedLecturer',
                attributes: ['id', 'first_name', 'last_name', 'username'],
            }
          ]
        }
      ],
      order: [['Class.semester', 'ASC'], ['Class.name', 'ASC']]
    });
    res.status(200).json(enrollments);
  } catch (error) {
    console.error('Error fetching classes by student:', error);
    res.status(500).json({ error: 'Failed to retrieve classes for this student.' });
  }
};

module.exports = {
  enrollStudent,
  unenrollStudent,
  getStudentsByClass,
  getClassesByStudent,
};