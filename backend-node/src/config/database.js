require('dotenv').config();

const isRemote = process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1';

const baseConfig = {
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'nyayaai',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  dialect: 'mysql',
  logging: false,
  pool: { max: 5, min: 0, acquire: 60000, idle: 10000 },
  dialectOptions: isRemote ? {
    ssl: { rejectUnauthorized: false },
    connectTimeout: 60000,
  } : {},
};

module.exports = {
  development: baseConfig,
  test: { ...baseConfig, database: 'nyayaai_test' },
  production: { ...baseConfig, pool: { max: 10, min: 2, acquire: 60000, idle: 20000 } },
};
