const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const isLocalHost = !process.env.DB_HOST || ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST);
const useSsl = process.env.DB_SSL === 'true' || (!isLocalHost && process.env.DB_SSL !== 'false');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ...(useSsl
    ? {
        ssl: {
          ca: fs.readFileSync(path.join(__dirname, 'ca.pem')),
          rejectUnauthorized: true
        }
      }
    : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;