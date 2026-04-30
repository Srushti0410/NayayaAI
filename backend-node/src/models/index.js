const Sequelize = require('sequelize');
const path = require('path');
const config = require('../config/database');

const sequelize = new Sequelize(
  config[process.env.NODE_ENV || 'development']
);

const db = {};

// Import models
db.User = require('./User')(sequelize, Sequelize);
db.Lawyer = require('./Lawyer')(sequelize, Sequelize);
db.Chat = require('./Chat')(sequelize, Sequelize);
db.Message = require('./Message')(sequelize, Sequelize);
db.CaseSummary = require('./CaseSummary')(sequelize, Sequelize);
db.LawyerAssignment = require('./LawyerAssignment')(sequelize, Sequelize);
db.ActivityLog = require('./ActivityLog')(sequelize, Sequelize);

// Define associations
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
