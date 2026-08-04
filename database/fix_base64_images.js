/**
 * fix_base64_images.js
 * Extracts Base64-encoded images from the news table in MySQL,
 * saves them as actual files to backend/uploads/, and
 * updates the DB records to use the file path instead.
 */

const fs = require('fs');
const path = require('path');

// Resolve node_modules from backend directory
module.paths.push(path.join(__dirname, '..', 'backend', 'node_modules'));

const mysql = require('mysql2/promise');

// Load environment variables from backend/.env
const envPath = path.join(__dirname, '..', 'backend', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.trim().match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let val = match[2].trim();
      if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
        val = val.substring(1, val.length - 1);
      }
      process.env[key] = val;
    }
  });
}

const dbHost = process.env.DB_HOST || '127.0.0.1';
const dbPort = process.env.DB_PORT || 3306;
const dbUser = process.env.DB_USER || 'root';
const dbPassword = process.env.DB_PASSWORD || '';
const dbName = process.env.DB_NAME || 'tvk_mla_db';

const uploadsDir = path.join(__dirname, '..', 'backend', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

async function extractBase64Images() {
  console.log('Connecting to MySQL...');
  const connection = await mysql.createConnection({
    host: dbHost,
    port: dbPort,
    user: dbUser,
    password: dbPassword,
    database: dbName
  });

  console.log('Connected. Fetching news with base64 images...');
  const [rows] = await connection.query('SELECT id, image_url FROM news');

  let updated = 0;
  let skipped = 0;

  for (const row of rows) {
    const { id, image_url } = row;

    if (!image_url || !image_url.startsWith('data:image')) {
      console.log(`  [SKIP] ${id} — not a base64 data URI`);
      skipped++;
      continue;
    }

    // Parse the data URI: data:image/jpeg;base64,<data>
    const match = image_url.match(/^data:(image\/\w+);base64,(.+)$/s);
    if (!match) {
      console.log(`  [SKIP] ${id} — could not parse data URI`);
      skipped++;
      continue;
    }

    const mimeType = match[1]; // e.g. image/jpeg
    const base64Data = match[2];
    const ext = mimeType.split('/')[1] || 'jpg';

    // Create a unique filename based on news id
    const filename = `news-${id}-img.${ext}`;
    const filepath = path.join(uploadsDir, filename);

    try {
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(filepath, buffer);
      const sizeKB = Math.round(buffer.length / 1024);
      console.log(`  [SAVE] ${id} → /uploads/${filename} (${sizeKB} KB)`);

      // Update the database record
      await connection.query(
        'UPDATE news SET image_url = ? WHERE id = ?',
        [`/uploads/${filename}`, id]
      );
      updated++;
    } catch (err) {
      console.error(`  [ERROR] ${id} — ${err.message}`);
    }
  }

  await connection.end();
  console.log(`\nDone! Updated: ${updated}, Skipped: ${skipped}`);
}

extractBase64Images().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
