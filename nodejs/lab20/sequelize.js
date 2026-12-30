require('dotenv').config({ path: __dirname + '/.env' });

const { Sequelize } = require('sequelize');
const fs = require('fs');
const path = require('path');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'node_lab20',
  process.env.DB_USER || 'root',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    dialect: 'mysql',
    dialectOptions: process.env.DB_PUBLIC_KEY ? {
      serverPublicKey: fs.readFileSync(path.resolve(__dirname, process.env.DB_PUBLIC_KEY), 'utf8')
    } : {},
    logging: (sql) => console.log('[SQL]', sql)
  }
);

module.exports = sequelize;
