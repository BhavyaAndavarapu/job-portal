const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const isLocalHost = !process.env.DB_HOST || ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST);
const sslMode = (process.env.DB_SSL || '').toLowerCase();

function buildSslConfig() {
  if (sslMode === 'false') return undefined;
  if (!sslMode && isLocalHost) return undefined;
  if (sslMode === 'system') {
    return { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  }
  const ca = process.env.DB_CA_CERT
    ? process.env.DB_CA_CERT.replace(/\\n/g, '\n')
    : fs.readFileSync(path.join(__dirname, 'ca.pem'));
  return { ca, rejectUnauthorized: true };
}

const sslConfig = buildSslConfig();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ...(sslConfig ? { ssl: sslConfig } : {}),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;