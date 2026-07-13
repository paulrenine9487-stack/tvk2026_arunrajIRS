-- MySQL Database Schema for TVK Tiruchengodu MLA constituency portal

CREATE DATABASE IF NOT EXISTS tvk_mla_db;
USE tvk_mla_db;

-- 1. Settings Table
CREATE TABLE IF NOT EXISTS settings (
  setting_key VARCHAR(100) PRIMARY KEY,
  setting_value TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Users (Admin Auth) Table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. News Table
CREATE TABLE IF NOT EXISTS news (
  id VARCHAR(100) PRIMARY KEY,
  category VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  image_url LONGTEXT NULL,
  original_link TEXT NULL,
  is_featured BOOLEAN DEFAULT FALSE,
  is_breaking BOOLEAN DEFAULT FALSE,
  is_latest BOOLEAN DEFAULT FALSE,
  is_recommanded BOOLEAN DEFAULT FALSE,
  status_active BOOLEAN DEFAULT TRUE,
  title_en VARCHAR(255) NULL,
  title_ta VARCHAR(255) NULL,
  content_en LONGTEXT NULL,
  content_ta LONGTEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(100) PRIMARY KEY,
  title_en VARCHAR(255) NULL,
  title_ta VARCHAR(255) NULL,
  description_en TEXT NULL,
  description_ta TEXT NULL,
  status VARCHAR(50) NOT NULL,
  location_en VARCHAR(255) NULL,
  location_ta VARCHAR(255) NULL,
  impact_en VARCHAR(255) NULL,
  impact_ta VARCHAR(255) NULL,
  date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Gallery Table
CREATE TABLE IF NOT EXISTS gallery (
  id VARCHAR(100) PRIMARY KEY,
  caption_en VARCHAR(255) NULL,
  caption_ta VARCHAR(255) NULL,
  image_url LONGTEXT NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Videos Table
CREATE TABLE IF NOT EXISTS videos (
  id VARCHAR(100) PRIMARY KEY,
  title_en VARCHAR(255) NULL,
  title_ta VARCHAR(255) NULL,
  video_url LONGTEXT NOT NULL,
  thumbnail_url LONGTEXT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Grievances Table
CREATE TABLE IF NOT EXISTS grievances (
  id VARCHAR(100) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NULL,
  ward VARCHAR(50) NOT NULL,
  problem_type VARCHAR(100) NOT NULL,
  details TEXT NOT NULL,
  date DATE NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
