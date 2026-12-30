require('dotenv').config({ path: __dirname + '/.env' });
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'node_lab20',
  connectionLimit: 5,
  ...(process.env.DB_PUBLIC_KEY ? {
    serverPublicKey: fs.readFileSync(path.resolve(__dirname, process.env.DB_PUBLIC_KEY), 'utf8')
  } : {})
});

module.exports = pool;
