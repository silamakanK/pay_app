const jwt = require('jsonwebtoken');
const config = require('../config/env');

const signAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
