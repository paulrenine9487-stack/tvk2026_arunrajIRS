const fs = require('fs');
const path = require('path');

// Ensure database script resolves node_modules from backend directory
module.paths.push(path.join(__dirname, '..', 'backend', 'node_modules'));

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Load environment variables from backend/.env
const envPath = path.join(__dirname, '..', 'backend', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.trim().match(/^([^=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      let val = match[2].trim();
      // Remove surrounding quotes if present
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

async function migrate() {
  console.log("Starting full-stack database migration...");
  console.log(`Connecting to MySQL host: ${dbHost}:${dbPort} as user: ${dbUser}`);

  let connection;
  try {
    // 1. Initial connection without database target to ensure DB exists
    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      multipleStatements: true
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE \`${dbName}\`;`);
    console.log(`Verified database '${dbName}' exists.`);

    // 2. Read and execute database/schema.sql
    const schemaPath = path.join(__dirname, 'schema.sql');
    if (!fs.existsSync(schemaPath)) {
      throw new Error(`schema.sql not found at: ${schemaPath}`);
    }
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    await connection.query(schemaSql);
    console.log("Database schema tables successfully loaded/verified.");

    // 3. Read db.json from project root
    const jsonDbPath = path.join(__dirname, '..', 'db.json');
    if (!fs.existsSync(jsonDbPath)) {
      console.log(`JSON database not found at ${jsonDbPath}. Skipping data imports.`);
      return;
    }
    const jsonDb = JSON.parse(fs.readFileSync(jsonDbPath, 'utf8'));

    // 4. Migrate settings
    if (jsonDb.config) {
      console.log("Migrating site configuration settings...");
      for (const key in jsonDb.config) {
        const val = jsonDb.config[key];
        const valStr = typeof val === 'object' ? JSON.stringify(val) : String(val);
        // Upsert key-value
        await connection.query(
          `INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) 
           ON DUPLICATE KEY UPDATE setting_value = ?`,
          [key, valStr, valStr]
        );
      }
      console.log("Site configuration settings successfully loaded.");
    }

    // 5. Migrate admin users (using password in config as default seed)
    const adminPass = (jsonDb.config && jsonDb.config.admin_password) || 'tvk2026';
    const [existingUsers] = await connection.query("SELECT * FROM users WHERE username = 'admin'");
    if (existingUsers.length === 0) {
      console.log("Seeding default admin user 'admin'...");
      const passwordHash = await bcrypt.hash(adminPass, 10);
      await connection.query(
        "INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)",
        ['admin', passwordHash, 'admin']
      );
      console.log(`Admin user successfully seeded with username 'admin' and password matching config.`);
    }

    // 6. Migrate news
    if (jsonDb.news && Array.isArray(jsonDb.news)) {
      console.log(`Migrating ${jsonDb.news.length} news articles...`);
      for (const article of jsonDb.news) {
        await connection.query(
          `INSERT INTO news (id, category, date, image_url, original_link, is_featured, is_breaking, is_latest, is_recommanded, status_active, title_en, title_ta, content_en, content_ta) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE category=?, date=?, image_url=?, original_link=?, is_featured=?, is_breaking=?, is_latest=?, is_recommanded=?, status_active=?, title_en=?, title_ta=?, content_en=?, content_ta=?`,
          [
            article.id, article.category, article.date, article.image_url || null, article.original_link || null,
            !!article.is_featured, !!article.is_breaking, !!article.is_latest, !!article.is_recommanded, article.status_active !== false,
            article.title_en || null, article.title_ta || null, article.content_en || null, article.content_ta || null,
            // Update bindings
            article.category, article.date, article.image_url || null, article.original_link || null,
            !!article.is_featured, !!article.is_breaking, !!article.is_latest, !!article.is_recommanded, article.status_active !== false,
            article.title_en || null, article.title_ta || null, article.content_en || null, article.content_ta || null
          ]
        );
      }
      console.log("News articles successfully migrated.");
    }

    // 7. Migrate projects
    if (jsonDb.projects && Array.isArray(jsonDb.projects)) {
      console.log(`Migrating ${jsonDb.projects.length} projects...`);
      for (const project of jsonDb.projects) {
        await connection.query(
          `INSERT INTO projects (id, title_en, title_ta, description_en, description_ta, status, location_en, location_ta, impact_en, impact_ta, date) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, description_en=?, description_ta=?, status=?, location_en=?, location_ta=?, impact_en=?, impact_ta=?, date=?`,
          [
            project.id, project.title_en || null, project.title_ta || null, project.description_en || null, project.description_ta || null,
            project.status || 'ongoing', project.location_en || null, project.location_ta || null, project.impact_en || null, project.impact_ta || null,
            project.date || null,
            // Update bindings
            project.title_en || null, project.title_ta || null, project.description_en || null, project.description_ta || null,
            project.status || 'ongoing', project.location_en || null, project.location_ta || null, project.impact_en || null, project.impact_ta || null,
            project.date || null
          ]
        );
      }
      console.log("Projects successfully migrated.");
    }

    // 8. Migrate gallery
    if (jsonDb.gallery && Array.isArray(jsonDb.gallery)) {
      console.log(`Migrating ${jsonDb.gallery.length} gallery items...`);
      for (const item of jsonDb.gallery) {
        await connection.query(
          `INSERT INTO gallery (id, caption_en, caption_ta, image_url, date) 
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE caption_en=?, caption_ta=?, image_url=?, date=?`,
          [
            item.id, item.caption_en || null, item.caption_ta || null, item.image_url, item.date,
            // Update bindings
            item.caption_en || null, item.caption_ta || null, item.image_url, item.date
          ]
        );
      }
      console.log("Gallery items successfully migrated.");
    }

    // 9. Migrate videos
    if (jsonDb.videos && Array.isArray(jsonDb.videos)) {
      console.log(`Migrating ${jsonDb.videos.length} videos...`);
      for (const video of jsonDb.videos) {
        await connection.query(
          `INSERT INTO videos (id, title_en, title_ta, video_url, thumbnail_url, date) 
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE title_en=?, title_ta=?, video_url=?, thumbnail_url=?, date=?`,
          [
            video.id, video.title_en || null, video.title_ta || null, video.video_url, video.thumbnail_url || null, video.date,
            // Update bindings
            video.title_en || null, video.title_ta || null, video.video_url, video.thumbnail_url || null, video.date
          ]
        );
      }
      console.log("Videos successfully migrated.");
    }

    console.log("All data successfully migrated to MySQL! Integration complete.");

  } catch (err) {
    console.error("Migration script failed:", err);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

migrate();
