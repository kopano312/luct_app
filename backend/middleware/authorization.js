const { User, Role } = require('../models');

const authorizeRoles = (...roles) => {
  return async (req, res, next) => {
    try {
      const userId = req.user.userId; // Retrieved from authenticateToken middleware

      // Fetch the user and their role from the database
      const user = await User.findByPk(userId, {
        include: {
          model: Role,
          attributes: ['role_name'], // Only fetch the role name
        },
      });

      if (!user) {
        return res.status(401).json({ error: 'User not found.' });
      }

      const userRoleName = user.Role.role_name;

      // Check if the user's role is included in the allowed roles
      if (!roles.includes(userRoleName)) {
        return res.status(403).json({ error: `Access denied. Role '${userRoleName}' is not authorized for this action.` });
      }

      // If authorized, continue to the next middleware/route handler
      next();
    } catch (error) {
      console.error('Authorization error:', error);
      res.status(500).json({ error: 'Internal server error during authorization.' });
    }
  };
};

module.exports = authorizeRoles;