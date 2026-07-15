const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function setup() {
  const username = 'tiruchengodu.mla@tvk.org.in';
  const password = 'tvk2026';
  const hash = await bcrypt.hash(password, 10);
  
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    if (rows.length > 0) {
      await db.query('UPDATE users SET password_hash = ? WHERE username = ?', [hash, username]);
      console.log('Password updated for ' + username + ' to ' + password);
    } else {
      await db.query('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash]);
      console.log('User created: ' + username + ' with password: ' + password);
    }
  } catch (err) {
    console.error(err);
  } finally {
    process.exit();
  }
}

setup();
