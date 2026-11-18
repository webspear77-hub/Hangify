<?php
/**
 * HANGIFY™ Database & API Configuration
 * Supports MySQL / MariaDB (phpMyAdmin) with fallback to JSON storage.
 */

// Allow CORS for development & API requests
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Session configuration for secure admin auth
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// -------------------------------------------------------------
// MySQL Database Credentials (Configure in Hostinger phpMyAdmin)
// -------------------------------------------------------------
define('DB_HOST', 'localhost');
define('DB_NAME', 'u835254770_hangify'); // Replace with your Hostinger DB name if created
define('DB_USER', 'u835254770_hangify'); // Replace with your Hostinger DB user if created
define('DB_PASS', '');                   // Replace with your Hostinger DB password

// Local JSON storage directory (automatic fallback if MySQL is not yet configured)
define('DATA_DIR', __DIR__ . '/data');
define('UPLOAD_DIR', __DIR__ . '/../uploads');

if (!file_exists(DATA_DIR)) {
    @mkdir(DATA_DIR, 0755, true);
}
if (!file_exists(UPLOAD_DIR)) {
    @mkdir(UPLOAD_DIR, 0755, true);
}

/**
 * Get PDO Database Connection
 * Returns PDO instance if MySQL connected, or null to trigger JSON fallback.
 */
function getDbConnection() {
    static $pdo = null;
    if ($pdo !== null) return $pdo;

    // Only attempt if DB_PASS or DB_NAME is set
    if (empty(DB_NAME) || DB_PASS === '') {
        return null;
    }

    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4";
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 2,
        ]);
        initDatabaseTables($pdo);
        return $pdo;
    } catch (Exception $e) {
        // Fallback to JSON file storage mode gracefully
        return null;
    }
}

/**
 * Auto-create required tables on first MySQL connection
 */
function initDatabaseTables($pdo) {
    $sql = "
    CREATE TABLE IF NOT EXISTS hangify_admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS hangify_categories (
        id INT AUTO_INCREMENT PRIMARY KEY,
        category_key VARCHAR(100) UNIQUE NOT NULL,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        thumbnail_icon VARCHAR(255) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS hangify_charms (
        id VARCHAR(100) PRIMARY KEY,
        name VARCHAR(150) NOT NULL,
        category VARCHAR(100) NOT NULL,
        icon VARCHAR(255) NOT NULL,
        tags TEXT,
        price DECIMAL(10,2) DEFAULT 0.00,
        is_free TINYINT(1) DEFAULT 1,
        cord_drawn TINYINT(1) DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS hangify_analytics (
        id INT AUTO_INCREMENT PRIMARY KEY,
        event_type VARCHAR(50) NOT NULL,
        event_data JSON,
        ip_hash VARCHAR(64) DEFAULT '',
        user_agent VARCHAR(255) DEFAULT '',
        platform VARCHAR(50) DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_event (event_type),
        INDEX idx_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ";
    try {
        $pdo->exec($sql);
    } catch (Exception $e) {
        // Table init error ignored
    }
}

/**
 * JSON Helper utilities for fallback storage
 */
function getJsonData($filename, $default = []) {
    $file = DATA_DIR . '/' . $filename;
    if (!file_exists($file)) {
        file_put_contents($file, json_encode($default, JSON_PRETTY_PRINT));
        return $default;
    }
    $content = file_get_contents($file);
    $data = json_decode($content, true);
    return is_array($data) ? $data : $default;
}

function saveJsonData($filename, $data) {
    $file = DATA_DIR . '/' . $filename;
    file_put_contents($file, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

/**
 * Return JSON response
 */
function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}
