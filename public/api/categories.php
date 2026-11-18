<?php
/**
 * HANGIFY™ Categories API
 */
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

// Helper to check admin auth for modifying actions
function requireAdminAuth() {
    $headers = getallheaders();
    $token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
    if (empty($_SESSION['hangify_admin_auth']) && (empty($token) || empty($_SESSION['hangify_auth_token']) || $token !== $_SESSION['hangify_auth_token'])) {
        jsonResponse(['success' => false, 'message' => 'Admin authorization required'], 401);
    }
}

// -------------------------------------------------------------
// GET: List all custom categories
// -------------------------------------------------------------
if ($method === 'GET') {
    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->query("SELECT * FROM hangify_categories ORDER BY id DESC");
        $categories = $stmt->fetchAll();
    } else {
        $categories = getJsonData('categories.json', []);
    }
    jsonResponse(['success' => true, 'categories' => $categories]);
}

// -------------------------------------------------------------
// POST: Add new category
// -------------------------------------------------------------
if ($method === 'POST') {
    requireAdminAuth();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    
    $name = trim($input['name'] ?? '');
    $categoryKey = trim($input['category_key'] ?? '') ?: preg_replace('/[^a-zA-Z0-9_-]/', '', str_replace(' ', '-', strtolower($name)));
    $description = trim($input['description'] ?? '');
    $thumbnailIcon = trim($input['thumbnail_icon'] ?? '');

    if (empty($name)) {
        jsonResponse(['success' => false, 'message' => 'Category name is required'], 400);
    }

    $pdo = getDbConnection();
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO hangify_categories (category_key, name, description, thumbnail_icon) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), thumbnail_icon = VALUES(thumbnail_icon)");
            $stmt->execute([$categoryKey, $name, $description, $thumbnailIcon]);
            $newId = $pdo->lastInsertId();
        } catch (Exception $e) {
            jsonResponse(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
        }
    } else {
        $categories = getJsonData('categories.json', []);
        $newCat = [
            'id' => uniqid(),
            'category_key' => $categoryKey,
            'name' => $name,
            'description' => $description,
            'thumbnail_icon' => $thumbnailIcon,
            'created_at' => date('Y-m-d H:i:s'),
        ];
        // Check if exists
        $found = false;
        foreach ($categories as &$c) {
            if ($c['category_key'] === $categoryKey) {
                $c = array_merge($c, $newCat);
                $found = true;
                break;
            }
        }
        if (!$found) {
            $categories[] = $newCat;
        }
        saveJsonData('categories.json', $categories);
    }

    jsonResponse([
        'success' => true,
        'message' => 'Category created successfully!',
        'category' => [
            'category_key' => $categoryKey,
            'name' => $name,
            'description' => $description,
            'thumbnail_icon' => $thumbnailIcon,
        ]
    ]);
}

// -------------------------------------------------------------
// DELETE: Delete category
// -------------------------------------------------------------
if ($method === 'DELETE') {
    requireAdminAuth();
    $key = $_GET['key'] ?? '';
    if (empty($key)) {
        jsonResponse(['success' => false, 'message' => 'Category key required'], 400);
    }

    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->prepare("DELETE FROM hangify_categories WHERE category_key = ?");
        $stmt->execute([$key]);
    } else {
        $categories = getJsonData('categories.json', []);
        $categories = array_values(array_filter($categories, fn($c) => $c['category_key'] !== $key));
        saveJsonData('categories.json', $categories);
    }

    jsonResponse(['success' => true, 'message' => 'Category deleted']);
}

jsonResponse(['error' => 'Method not allowed'], 405);
