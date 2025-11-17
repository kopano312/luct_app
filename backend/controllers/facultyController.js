const { Faculty } = require('../models');

const getAllFaculties = async (req, res) => {
  try {
    const faculties = await Faculty.findAll();
    res.status(200).json(faculties);
  } catch (error) {
    console.error('Error fetching faculties:', error);
    res.status(500).json({ error: 'Failed to retrieve faculties.' });
  }
};

const getFacultyById = async (req, res) => {
  try {
    const facultyId = req.params.id;
    const faculty = await Faculty.findByPk(facultyId);

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found.' });
    }

    res.status(200).json(faculty);
  } catch (error) {
    console.error('Error fetching faculty:', error);
    res.status(500).json({ error: 'Failed to retrieve faculty.' });
  }
};

const createFaculty = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required.' });
    }

    const newFaculty = await Faculty.create({ name });
    res.status(201).json({ message: 'Faculty created successfully', faculty: newFaculty });
  } catch (error) {
    console.error('Error creating faculty:', error);
    res.status(500).json({ error: 'Failed to create faculty.' });
  }
};

const updateFaculty = async (req, res) => {
  try {
    const facultyId = req.params.id;
    const { name } = req.body;

    const faculty = await Faculty.findByPk(facultyId);

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found.' });
    }

    await faculty.update({ name: name || faculty.name });
    res.status(200).json({ message: 'Faculty updated successfully', faculty });
  } catch (error) {
    console.error('Error updating faculty:', error);
    res.status(500).json({ error: 'Failed to update faculty.' });
  }
};

const deleteFaculty = async (req, res) => {
  try {
    const facultyId = req.params.id;

    const faculty = await Faculty.findByPk(facultyId);

    if (!faculty) {
      return res.status(404).json({ error: 'Faculty not found.' });
    }

    await faculty.destroy();
    res.status(200).json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    console.error('Error deleting faculty:', error);
    res.status(500).json({ error: 'Failed to delete faculty.' });
  }
};

module.exports = {
  getAllFaculties,
  getFacultyById,
  createFaculty,
  updateFaculty,
  deleteFaculty,
};