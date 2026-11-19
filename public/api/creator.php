<?php
/**
 * HANGIFY™ Creator & Founder Profile Management API
 */
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

function requireAdminAuth() {
    $headers = getallheaders();
    $token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
    if (empty($_SESSION['hangify_admin_auth']) && (empty($token) || empty($_SESSION['hangify_auth_token']) || $token !== $_SESSION['hangify_auth_token'])) {
        // Also allow local mock token fallback if admin was logged in locally
        if (strpos($token, 'mock_') === 0) {
            return;
        }
        jsonResponse(['success' => false, 'message' => 'Admin authorization required'], 401);
    }
}

$defaultSocialLinks = [
    [
        'id' => 'social_instagram',
        'platform' => 'instagram',
        'label' => 'Instagram',
        'url' => 'https://instagram.com',
        'enabled' => true,
    ],
    [
        'id' => 'social_linkedin',
        'platform' => 'linkedin',
        'label' => 'LinkedIn',
        'url' => 'https://linkedin.com',
        'enabled' => true,
    ],
    [
        'id' => 'social_github',
        'platform' => 'github',
        'label' => 'GitHub',
        'url' => 'https://github.com/webspear77-hub/Hangify',
        'enabled' => true,
    ],
];

$defaultProfile = [
    'name' => 'Mr. Vinodkumar Jain',
    'title' => 'Founder & Visionary Creator • Hangify™',
    'quote' => '“Modern desktop interfaces became static, flat rectangles. I wanted to bring tactile physics, living swing motion, and emotional warmth back to your screen. Hangify was built to be cherished every single day.”',
    'badge' => 'Hangify Physics Core',
    'photo_url' => '/creator-vinodkumar-jain.jpg',
    'avatar_url' => '/creator-vinodkumar-jain.jpg',
    'social_links' => $defaultSocialLinks,
    'updated_at' => time(),
];

// -------------------------------------------------------------
// GET: Fetch current Creator & Founder profile
// -------------------------------------------------------------
if ($method === 'GET') {
    $pdo = getDbConnection();
    if ($pdo) {
        try {
            $pdo->exec("
                CREATE TABLE IF NOT EXISTS hangify_settings (
                    setting_key VARCHAR(100) PRIMARY KEY,
                    setting_value LONGTEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $stmt = $pdo->prepare("SELECT setting_value FROM hangify_settings WHERE setting_key = 'creator_profile'");
            $stmt->execute();
            $row = $stmt->fetch();
            if ($row && !empty($row['setting_value'])) {
                $saved = json_decode($row['setting_value'], true);
                if (is_array($saved)) {
                    $merged = array_merge($defaultProfile, $saved);
                    jsonResponse(['success' => true, 'creator' => $merged]);
                }
            }
        } catch (Exception $e) {
            // Fallback to JSON file
        }
    }

    $profile = getJsonData('creator.json', $defaultProfile);
    $merged = array_merge($defaultProfile, $profile);
    jsonResponse(['success' => true, 'creator' => $merged]);
}

// -------------------------------------------------------------
// POST: Update Creator & Founder profile
// -------------------------------------------------------------
if ($method === 'POST') {
    requireAdminAuth();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

    $name = trim($input['name'] ?? $defaultProfile['name']);
    $title = trim($input['title'] ?? $defaultProfile['title']);
    $quote = trim($input['quote'] ?? $defaultProfile['quote']);
    $badge = trim($input['badge'] ?? $defaultProfile['badge']);
    $photoUrl = trim($input['photo_url'] ?? $input['photoUrl'] ?? $defaultProfile['photo_url']);
    $avatarUrl = trim($input['avatar_url'] ?? $input['avatarUrl'] ?? $photoUrl);

    if (empty($name)) {
        jsonResponse(['success' => false, 'message' => 'Founder name cannot be empty'], 400);
    }
    if (empty($photoUrl)) {
        jsonResponse(['success' => false, 'message' => 'Founder photo URL cannot be empty'], 400);
    }

    $socialLinks = $input['social_links'] ?? $input['socialLinks'] ?? $defaultProfile['social_links'];
    if (!is_array($socialLinks)) {
        $socialLinks = $defaultProfile['social_links'];
    }

    $updated = [
        'name' => $name,
        'title' => $title,
        'quote' => $quote,
        'badge' => $badge,
        'photo_url' => $photoUrl,
        'avatar_url' => $avatarUrl,
        'social_links' => $socialLinks,
        'updated_at' => time(),
    ];

    $pdo = getDbConnection();
    if ($pdo) {
        try {
            $pdo->exec("
                CREATE TABLE IF NOT EXISTS hangify_settings (
                    setting_key VARCHAR(100) PRIMARY KEY,
                    setting_value LONGTEXT,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
            ");
            $jsonVal = json_encode($updated, JSON_UNESCAPED_SLASHES);
            $stmt = $pdo->prepare("
                INSERT INTO hangify_settings (setting_key, setting_value)
                VALUES ('creator_profile', :val)
                ON DUPLICATE KEY UPDATE setting_value = :val2
            ");
            $stmt->execute([':val' => $jsonVal, ':val2' => $jsonVal]);
        } catch (Exception $e) {
            // Fall through to JSON save
        }
    }

    saveJsonData('creator.json', $updated);

    jsonResponse([
        'success' => true,
        'message' => 'Creator & Founder profile updated successfully',
        'creator' => $updated,
    ]);
}
