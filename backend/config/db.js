const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'tvk_mla_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+05:30' // IST
});

// Test DB Connection
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL Database Connected successfully');
    connection.release();
  } catch (err) {
    console.error('MySQL Connection Error:', err.message);
  }
})();

module.exports = pool;
