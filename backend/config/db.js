const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tvk_mla_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verify connection
pool.getConnection()
  .then(conn => {
    console.log('Successfully connected to MySQL database pool.');
    conn.release();
  })
  .catch(err => {
    console.error('MySQL database pool connection failure:', err.message);
  });

module.exports = pool;
