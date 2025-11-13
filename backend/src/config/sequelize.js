const db = require('../../models');

module.exports = {
  sequelize: db.sequelize,
  Sequelize: db.Sequelize,
  models: db,
};
