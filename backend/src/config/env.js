require('dotenv').config();

const getNumber = (value, fallback) => {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: getNumber(process.env.PORT, 3001),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  platformUrl: process.env.PLATFORM_BASE_URL || 'http://localhost:3001',
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  adminBootstrapToken: process.env.ADMIN_BOOTSTRAP_TOKEN || null,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/payments_platform',
  psp: {
    baseUrl: process.env.PSP_BASE_URL || 'http://localhost:4001',
    callbackSecret: process.env.PSP_CALLBACK_SECRET || 'psp-secret',
  },
};
