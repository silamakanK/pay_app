const asyncHandler = require('../middlewares/asyncHandler');
const authService = require('../services/auth.service');
const { badRequest } = require('../utils/errors');

const bootstrapAdmin = asyncHandler(async (req, res) => {
  const { email, password, token } = req.body;

  if (!email || !password || !token) {
    throw badRequest('email, password and token are required');
  }

  const admin = await authService.bootstrapAdmin({ email, password, token });

  res.status(201).json({
    success: true,
    data: admin,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw badRequest('email and password are required');
  }

  const result = await authService.login({ email, password });

  res.json({
    success: true,
    data: result,
  });
});

module.exports = {
  bootstrapAdmin,
  login,
};
