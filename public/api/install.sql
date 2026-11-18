-- ========================================================
-- HANGIFY™ Official phpMyAdmin MySQL Database Schema
-- Import this into Hostinger phpMyAdmin
-- ========================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Admin Users Table
CREATE TABLE IF NOT EXISTS `hangify_admins` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(100) UNIQUE NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default Admin Account (Username: admin | Password: HangifyAdmin@2026)
INSERT INTO `hangify_admins` (`username`, `password_hash`)
VALUES ('admin', '$2y$10$wT3yJqfX8b7hNq1z.e2GpeYmZ9uUjO8UjQ3e8O0S9r0GjT3W8n9bC')
ON DUPLICATE KEY UPDATE `username` = `username`;

-- 2. Dynamic Categories Table
CREATE TABLE IF NOT EXISTS `hangify_categories` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category_key` VARCHAR(100) UNIQUE NOT NULL,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT,
  `thumbnail_icon` VARCHAR(255) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Dynamic Charms Table
CREATE TABLE IF NOT EXISTS `hangify_charms` (
  `id` VARCHAR(100) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `icon` VARCHAR(255) NOT NULL,
  `tags` TEXT,
  `price` DECIMAL(10,2) DEFAULT 0.00,
  `is_free` TINYINT(1) DEFAULT 1,
  `cord_drawn` TINYINT(1) DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Analytics & Software Downloads Table
CREATE TABLE IF NOT EXISTS `hangify_analytics` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `event_type` VARCHAR(50) NOT NULL,
  `event_data` JSON,
  `ip_hash` VARCHAR(64) DEFAULT '',
  `user_agent` VARCHAR(255) DEFAULT '',
  `platform` VARCHAR(50) DEFAULT '',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_event` (`event_type`),
  INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
