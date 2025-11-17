// backend/models/index.js (Updated)
const sequelize = require('../config/database');
const User = require('./User');
const Role = require('./Role');
const Faculty = require('./Faculty');
const Course = require('./Course');
const Class = require('./Class');
const Lecture = require('./Lecture');
const AttendanceReport = require('./AttendanceReport');
const ReportFeedback = require('./ReportFeedback');
const Enrollment = require('./Enrollment');
const Rating = require('./Rating'); // Import the new Rating model

// Define Associations
// User belongs to a Role
User.belongsTo(Role, { foreignKey: 'role_id', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Role.hasMany(User, { foreignKey: 'role_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Course belongs to a Faculty
Course.belongsTo(Faculty, { foreignKey: 'faculty_id', onDelete: 'RESTRICT', onUpdate: 'CASCADE' });
Faculty.hasMany(Course, { foreignKey: 'faculty_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Class belongs to a Course
Class.belongsTo(Course, { foreignKey: 'course_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Course.hasMany(Class, { foreignKey: 'course_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Class belongs to a User (the assigned lecturer) - Optional assignment
Class.belongsTo(User, { foreignKey: 'lecturer_id', as: 'assignedLecturer', onDelete: 'SET NULL', onUpdate: 'CASCADE' });
User.hasMany(Class, { foreignKey: 'lecturer_id', as: 'taughtClasses', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Lecture belongs to a Class
Lecture.belongsTo(Class, { foreignKey: 'class_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Class.hasMany(Lecture, { foreignKey: 'class_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// AttendanceReport belongs to a Lecture
AttendanceReport.belongsTo(Lecture, { foreignKey: 'lecture_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Lecture.hasMany(AttendanceReport, { foreignKey: 'lecture_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// AttendanceReport belongs to a User (the reporting lecturer)
AttendanceReport.belongsTo(User, { foreignKey: 'reporting_lecturer_id', as: 'reportingLecturer', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
User.hasMany(AttendanceReport, { foreignKey: 'reporting_lecturer_id', as: 'submittedReports', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// ReportFeedback belongs to an AttendanceReport
ReportFeedback.belongsTo(AttendanceReport, { foreignKey: 'report_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
AttendanceReport.hasMany(ReportFeedback, { foreignKey: 'report_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// ReportFeedback belongs to a User (the PRL providing feedback)
ReportFeedback.belongsTo(User, { foreignKey: 'feedback_by_prl_id', as: 'prl', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
User.hasMany(ReportFeedback, { foreignKey: 'feedback_by_prl_id', as: 'givenFeedback', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Enrollment belongs to a User (the student)
Enrollment.belongsTo(User, { foreignKey: 'student_id', as: 'student', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
User.hasMany(Enrollment, { foreignKey: 'student_id', as: 'enrollments', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// Enrollment belongs to a Class
Enrollment.belongsTo(Class, { foreignKey: 'class_id', as: 'class', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
Class.hasMany(Enrollment, { foreignKey: 'class_id', as: 'enrolledStudents', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

// --- New Associations for Rating ---
// A Rating belongs to one Student
Rating.belongsTo(User, { foreignKey: 'student_id', as: 'student' });
// A Rating belongs to one Lecturer
Rating.belongsTo(User, { foreignKey: 'lecturer_id', as: 'lecturer' });
// A Rating belongs to one Class
Rating.belongsTo(Class, { foreignKey: 'class_id', as: 'class' });

// A Student (User) can submit many ratings
User.hasMany(Rating, { foreignKey: 'student_id', as: 'submittedRatings' });
// A Lecturer (User) can receive many ratings
User.hasMany(Rating, { foreignKey: 'lecturer_id', as: 'receivedRatings' });
// A Class can have many ratings
Class.hasMany(Rating, { foreignKey: 'class_id', as: 'classRatings' });

module.exports = {
  User,
  Role,
  Faculty,
  Course,
  Class,
  Lecture,
  AttendanceReport,
  ReportFeedback,
  Enrollment,
  Rating, // Export the Rating model
  sequelize,
};