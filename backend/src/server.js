const app = require('./app');
const config = require('./config/env');
const { sequelize } = require('./config/sequelize');
const { connectMongo } = require('./config/mongo');

const boot = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log('[sequelize] connected');

    await connectMongo().catch((err) => {
      console.warn('[mongo] connection skipped', err.message);
    });

    app.listen(config.port, () => {
      console.log(`API listening on port ${config.port}`);
    });
  } catch (error) {
    console.error('Server startup failed', error);
    process.exit(1);
  }
};

boot();
