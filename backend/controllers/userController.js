// backend/controllers/userController.js
const { User, Role } = require('../models'); // Ensure User and Role models are associated

const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query; // Get role from query parameters (e.g., /api/users?role=Lecturer)

    let whereClause = {};
    let includeRole = false; // Decide if Role needs to be included based on the request or default

    if (role) {
      // Find the role ID based on the name provided in the query
      const roleInstance = await Role.findOne({ where: { role_name: role } });
      if (!roleInstance) {
        return res.status(400).json({ error: 'Invalid role specified.' });
      }
      // Set the filter condition to match the found role ID
      whereClause.role_id = roleInstance.id;
      includeRole = true; // Include role info when filtering by role
    }

    // Fetch users based on the where clause
    const users = await User.findAll({
      where: whereClause,
      // Optionally include the associated Role details
      include: includeRole ? [{
        model: Role,
        attributes: ['id', 'role_name'], // Only fetch necessary role attributes
        as: 'Role' // Use the alias defined in the association if applicable
      }] : [] // If not filtering by role, maybe still include Role for general listing, or make it conditional
    });

    res.status(200).json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to retrieve users.' });
  }
};

// Add other user-related functions here if needed (e.g., getUserById, updateUser, deleteUser)
// const getUserById = async (req, res) => { ... };
// const updateUser = async (req, res) => { ... };
// const deleteUser = async (req, res) => { ... };

module.exports = {
  getAllUsers,
  // getUserById,
  // updateUser,
  // deleteUser,
};