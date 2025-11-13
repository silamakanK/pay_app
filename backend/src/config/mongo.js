const mongoose = require('mongoose');
const config = require('./env');

let connectionPromise = null;

const connectMongo = async () => {
  if (!config.mongoUri) {
    console.warn('[mongo] No MONGO_URI supplied, skipping connection.');
    return null;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = mongoose
    .connect(config.mongoUri, {
      autoIndex: true,
    })
    .then(() => {
      console.log('[mongo] Connected');
      return mongoose.connection;
    })
    .catch((error) => {
      console.error('[mongo] Connection error', error.message);
      connectionPromise = null;
      throw error;
    });

  return connectionPromise;
};

module.exports = {
  connectMongo,
};
