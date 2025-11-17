const bcrypt = require('bcryptjs');

const hashPassword = async (plainPassword) => {
  // Generate a salt (number of rounds = 12 is a common default)
  const saltRounds = 12;
  const salt = await bcrypt.genSalt(saltRounds);
  // Hash the password with the salt
  const hashedPassword = await bcrypt.hash(plainPassword, salt);
  return hashedPassword;
};

const comparePassword = async (plainPassword, hashedPassword) => {
  // Compare the plain password with the hashed password
  return await bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  hashPassword,
  comparePassword,
};