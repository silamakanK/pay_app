const { sequelize, models } = require('../config/sequelize');
const config = require('../config/env');
const { AppError, unauthorized, badRequest } = require('../utils/errors');
const { hashPassword, comparePassword } = require('../utils/crypto');
const { signAccessToken } = require('../utils/token');

const bootstrapAdmin = async ({ email, password, token }) => {
  if (!config.adminBootstrapToken) {
    throw new AppError('ADMIN_BOOTSTRAP_TOKEN is not configured', 400);
  }

  if (token !== config.adminBootstrapToken) {
    throw unauthorized('Invalid bootstrap token');
  }

  const existingAdmin = await models.User.findOne({
    where: { email },
  });

  if (existingAdmin) {
    throw badRequest('Admin account already exists for this email');
  }

  const passwordHash = await hashPassword(password);

  const adminUser = await sequelize.transaction(async (trx) => {
    return models.User.create(
      {
        email,
        passwordHash,
        role: 'admin',
      },
      { transaction: trx }
    );
  });

  return {
    id: adminUser.id,
    email: adminUser.email,
    role: adminUser.role,
  };
};

const login = async ({ email, password }) => {
  const user = await models.User.findOne({
    where: { email },
    include: [{ model: models.Merchant, as: 'merchant' }],
  });

  if (!user) {
    throw unauthorized('Invalid credentials');
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw unauthorized('Invalid credentials');
  }

  if (user.status !== 'active') {
    throw unauthorized('Account disabled');
  }

  const jwtPayload = {
    sub: user.id,
    role: user.role,
  };

  const token = signAccessToken(jwtPayload);

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      merchantId: user.merchant ? user.merchant.id : null,
    },
  };
};

module.exports = {
  bootstrapAdmin,
  login,
};
