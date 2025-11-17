const { User, Role } = require('../models'); // Import User and Role models
const { hashPassword, comparePassword } = require('../utils/helpers'); // Import hashing functions
const jwt = require('jsonwebtoken'); // Import jsonwebtoken
require('dotenv').config(); // Load JWT_SECRET from .env

const register = async (req, res) => {
  try {
    const { username, email, password, first_name, last_name } = req.body;

    // --- Validation (Basic Example) ---
    if (!username || !email || !password || !first_name || !last_name) {
      return res.status(400).json({ error: 'All fields (username, email, password, first_name, last_name) are required.' });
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

    // Find the 'Student' role ID (assuming it's created in the DB)
    // In a real app, you might want to ensure roles exist at startup or handle this gracefully.
    // For now, let's assume 'Student' role exists with ID 1 (based on initial insert if we had done it, or will be created).
    // A safer approach might be to find by name:
    const studentRole = await Role.findOne({ where: { role_name: 'Student' } });
    if (!studentRole) {
      // Handle case where 'Student' role doesn't exist - maybe create it or return an error
      // For now, let's assume it must exist and throw an error if not found.
      return res.status(500).json({ error: 'Student role not found. Please ensure default roles are set up.' });
    }

    // Hash the password
    const hashedPassword = await hashPassword(password);

    // Create the new user
    const newUser = await User.create({
      username,
      email,
      password_hash: hashedPassword, // Store the hashed password
      first_name,
      last_name,
      role_id: studentRole.id, // Assign the 'Student' role ID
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

    res.status(201).json({ message: 'User registered successfully', user: userResponse });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ error: 'Internal server error during registration.' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body; // Or email, depending on your login method

    // --- Validation (Basic Example) ---
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    // Find the user by username (or email if using email login)
    const user = await User.findOne({
      where: { username }, // Change to { email } if logging in with email
      include: Role, // Include the role details for the response or later checks
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // Compare the provided password with the stored hash
    const isPasswordValid = await comparePassword(password, user.password_hash);

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    // Generate a JWT token
    // Include user ID and role in the payload for easy access later
    const token = jwt.sign(
      { userId: user.id, roleId: user.role_id, role_name: user.Role.role_name }, // Payload
      process.env.JWT_SECRET, // Secret key from .env
      { expiresIn: '1h' } // Token expires in 1 hour (adjust as needed)
    );

    // Omit password_hash from the returned user object
    const userResponse = {
      id: user.id,
      username: user.username,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role_id: user.role_id,
      role_name: user.Role.role_name, // Include role name in the response
    };

    res.status(200).json({ message: 'Login successful', token, user: userResponse });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ error: 'Internal server error during login.' });
  }
};

module.exports = {
  register,
  login,
};