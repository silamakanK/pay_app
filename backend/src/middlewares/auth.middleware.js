const asyncHandler = require('./asyncHandler');
const { verifyAccessToken } = require('../utils/token');
const { unauthorized, forbidden } = require('../utils/errors');
const { models } = require('../config/sequelize');

const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw unauthorized('Missing authorization header');
  }

  const token = authHeader.split(' ')[1];
  let payload;

  try {
    payload = verifyAccessToken(token);
  } catch (error) {
    throw unauthorized('Invalid token');
  }

  const user = await models.User.findByPk(payload.sub, {
    include: [
      {
        model: models.Merchant,
        as: 'merchant',
        include: [{ model: models.MerchantCredential, as: 'credentials', where: { isActive: true }, required: false }],
      },
    ],
  });

  if (!user || user.status !== 'active') {
    throw unauthorized('User unavailable');
  }

  req.user = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  if (user.merchant) {
    req.merchant = user.merchant;
  }

  next();
});

const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      return next(unauthorized());
    }

    if (!roles.includes(req.user.role)) {
      return next(forbidden());
    }

    return next();
  };

const requireAdmin = requireRole('admin');
const requireMerchant = (req, res, next) => {
  if (!req.user) {
    return next(unauthorized());
  }

  if (req.user.role !== 'merchant') {
    return next(forbidden());
  }

  if (!req.merchant) {
    return next(forbidden('Merchant profile missing'));
  }

  return next();
};

module.exports = {
  authenticate,
  requireRole,
  requireAdmin,
  requireMerchant,
};
