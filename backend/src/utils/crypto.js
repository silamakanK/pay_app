const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const PASSWORD_SALT_ROUNDS = 10;
const CLIENT_SECRET_BYTES = 32;

const hashPassword = async (plain) => {
  return bcrypt.hash(plain, PASSWORD_SALT_ROUNDS);
};

const comparePassword = async (plain, hash) => {
  return bcrypt.compare(plain, hash);
};

const generateClientCredentials = () => {
  const clientToken = crypto.randomBytes(16).toString('hex');
  const clientSecret = crypto.randomBytes(CLIENT_SECRET_BYTES).toString('hex');
  return { clientToken, clientSecret };
};

const hashSecret = async (secret) => {
  return bcrypt.hash(secret, PASSWORD_SALT_ROUNDS);
};

module.exports = {
  hashPassword,
  comparePassword,
  generateClientCredentials,
  hashSecret,
};
