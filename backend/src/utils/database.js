const sql = require('mssql');
require('dotenv').config();
const logger = require('./logger'); // Import the logger

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true', // Use this for Azure SQL DBs
    trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true' // Change to true for local dev / self-signed certs
  }
};

let pool;

const connectDB = async () => {
  if (pool) {
    return pool;
  }
  try {
    pool = await sql.connect(config);
    logger.info('Connected to MSSQL'); // Use logger
    return pool;
  } catch (err) {
    logger.error('Database connection failed', err); // Use logger
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
  }
};

module.exports = {
  connectDB,
  sql
};
