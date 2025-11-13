require('dotenv').config();

const common = {
  dialect: 'postgres',
  logging: false,
  define: {
    underscored: true,
    paranoid: false,
  },
};

const env = (key, fallback) => process.env[key] || fallback;
const num = (key, fallback) => {
  const value = process.env[key];
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

module.exports = {
  development: {
    ...common,
    host: env('DB_HOST', '127.0.0.1'),
    port: num('DB_PORT', 5432),
    database: env('DB_NAME', 'pay_app_dev'),
    username: env('DB_USER', 'postgres'),
    password: env('DB_PASSWORD', 'postgres'),
  },
  test: {
    ...common,
    host: env('DB_HOST', '127.0.0.1'),
    port: num('DB_PORT', 5432),
    database: env('DB_NAME', 'pay_app_test'),
    username: env('DB_USER', 'postgres'),
    password: env('DB_PASSWORD', 'postgres'),
  },
  production: {
    ...common,
    host: env('DB_HOST', '127.0.0.1'),
    port: num('DB_PORT', 5432),
    database: env('DB_NAME', 'pay_app'),
    username: env('DB_USER', 'postgres'),
    password: env('DB_PASSWORD', 'postgres'),
    ssl: env('DB_SSL', 'false') === 'true',
  },
};
