// backend/server.js (Updated)
const express = require('express');
const cors = require('cors');
const { sequelize, Role } = require('./models');
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const classRoutes = require('./routes/classes');
const lectureRoutes = require('./routes/lectures');
const reportRoutes = require('./routes/reports');
const feedbackRoutes = require('./routes/feedback');
const enrollmentRoutes = require('./routes/enrollment');
const facultyRoutes = require('./routes/faculties');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const ratingRoutes = require('./routes/ratings'); // Import the new rating routes
const { Op } = require('sequelize');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'LUCT Reporting API is running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/lectures', lectureRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/enrollment', enrollmentRoutes);
app.use('/api/faculties', facultyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ratings', ratingRoutes); // Mount the rating routes under /api/ratings

const seedRoles = async () => {
  const defaultRoles = ['Student', 'Lecturer', 'PRL', 'PL'];
  for (const roleName of defaultRoles) {
    await Role.findOrCreate({
      where: { role_name: roleName },
      defaults: { role_name: roleName }
    });
  }
  console.log('Default roles checked/created.');
};

sequelize
  .sync({ alter: true }) // Use alter: true cautiously in development
  .then(() => {
    console.log('Database & tables created/updated!');
    return sequelize.authenticate();
  })
  .then(() => {
    console.log('Database connection has been established successfully.');
    return seedRoles();
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error('An error occurred:', err);
  });

// Error handling middleware (should be after routes)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  try {
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
});