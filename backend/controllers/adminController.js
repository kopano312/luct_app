const { User, Role } = require('../models');
const { hashPassword } = require('../utils/helpers');

const createUser = async (req, res) => {
  try {
    // The user making this request (req.user) must be a PL (checked by middleware in routes)
    const { username, email, password, first_name, last_name, role_id } = req.body;

    // --- Validation ---
    if (!username || !email || !password || !first_name || !last_name || !role_id) {
      return res.status(400).json({ error: 'All fields including role_id are required.' });
    }

    // Verify the role_id corresponds to an existing role
    const targetRole = await Role.findByPk(role_id);
    if (!targetRole) {
      return res.status(400).json({ error: 'Invalid role_id provided.' });
    }

    // Check if user already exists (by username or email)
    const existingUserByUsername = await User.findOne({ where: { username } });
    const existingUserByEmail = await User.findOne({ where: { email } });

    if (existingUserByUsername) {
      return res.status(409).json({ error: 'Username already exists.' });
    }
    if (existingUserByEmail) {
      return res.status(409).json({ error: 'Email already exists.' });
    }

    // Hash the new user's password
    const hashedPassword = await hashPassword(password);

    // Create the new user with the specified role ID
    const newUser = await User.create({
      username,
      email,
      password_hash: hashedPassword,
      first_name,
      last_name,
      role_id: role_id, // Assign the role specified by the PL
    });

    // Omit password_hash from the returned user object
    const userResponse = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      role_id: newUser.role_id,
    };

    res.status(201).json({ message: 'User created successfully', user: userResponse });
  } catch (error) {
    console.error('Admin User Creation Error:', error);
    res.status(500).json({ error: 'Internal server error during user creation.' });
  }
};

// You can add other admin functions here later if needed (e.g., update user role, delete user)
// const updateUserRole = async (req, res) => { ... };
// const deleteUser = async (req, res) => { ... };

module.exports = {
  createUser,
  // updateUserRole,
  // deleteUser,
};