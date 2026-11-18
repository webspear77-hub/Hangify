<?php
/**
 * HANGIFY™ Charms Management API
 */
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

function requireAdminAuth() {
    $headers = getallheaders();
    $token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
    if (empty($_SESSION['hangify_admin_auth']) && (empty($token) || empty($_SESSION['hangify_auth_token']) || $token !== $_SESSION['hangify_auth_token'])) {
        jsonResponse(['success' => false, 'message' => 'Admin authorization required'], 401);
    }
}

// -------------------------------------------------------------
// GET: List all custom charms
// -------------------------------------------------------------
if ($method === 'GET') {
    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->query("SELECT * FROM hangify_charms ORDER BY created_at DESC");
        $charms = $stmt->fetchAll();
        foreach ($charms as &$c) {
            $c['tags'] = !empty($c['tags']) ? explode(',', $c['tags']) : [];
            $c['is_free'] = (bool)$c['is_free'];
            $c['cord_drawn'] = (bool)$c['cord_drawn'];
        }
    } else {
        $charms = getJsonData('charms.json', []);
    }
    jsonResponse(['success' => true, 'charms' => $charms]);
}

// -------------------------------------------------------------
// POST: Add or Update charm
// -------------------------------------------------------------
if ($method === 'POST') {
    requireAdminAuth();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

    $id = trim($input['id'] ?? '') ?: 'charm_' . uniqid();
    $name = trim($input['name'] ?? '');
    $category = trim($input['category'] ?? 'Custom');
    $icon = trim($input['icon'] ?? '');
    $tags = is_array($input['tags'] ?? null) ? implode(',', $input['tags']) : trim($input['tags'] ?? '');
    $price = floatval($input['price'] ?? 0);
    $isFree = !empty($input['is_free']) ? 1 : 0;
    $cordDrawn = isset($input['cord_drawn']) ? (!empty($input['cord_drawn']) ? 1 : 0) : 1;

    if (empty($name)) {
        jsonResponse(['success' => false, 'message' => 'Charm name is required'], 400);
    }
    if (empty($icon)) {
        jsonResponse(['success' => false, 'message' => 'Charm icon/image is required'], 400);
    }

    $pdo = getDbConnection();
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO hangify_charms (id, name, category, icon, tags, price, is_free, cord_drawn) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE name = VALUES(name), category = VALUES(category), icon = VALUES(icon), tags = VALUES(tags), price = VALUES(price), is_free = VALUES(is_free), cord_drawn = VALUES(cord_drawn)");
            $stmt->execute([$id, $name, $category, $icon, $tags, $price, $isFree, $cordDrawn]);
        } catch (Exception $e) {
            jsonResponse(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
        }
    } else {
        $charms = getJsonData('charms.json', []);
        $newCharm = [
            'id' => $id,
            'name' => $name,
            'category' => $category,
            'icon' => $icon,
            'tags' => array_filter(array_map('trim', explode(',', $tags))),
            'price' => $price,
            'is_free' => (bool)$isFree,
            'cord_drawn' => (bool)$cordDrawn,
            'created_at' => date('Y-m-d H:i:s'),
        ];
        $found = false;
        foreach ($charms as &$c) {
            if ($c['id'] === $id) {
                $c = array_merge($c, $newCharm);
                $found = true;
                break;
            }
        }
        if (!$found) {
            $charms[] = $newCharm;
        }
        saveJsonData('charms.json', $charms);
    }

    jsonResponse([
        'success' => true,
        'message' => 'Charm added successfully!',
        'charm' => [
            'id' => $id,
            'name' => $name,
            'category' => $category,
            'icon' => $icon,
            'tags' => explode(',', $tags),
            'price' => $price,
            'is_free' => (bool)$isFree,
            'cord_drawn' => (bool)$cordDrawn,
        ]
    ]);
}

// -------------------------------------------------------------
// DELETE: Delete charm
// -------------------------------------------------------------
if ($method === 'DELETE') {
    requireAdminAuth();
    $id = $_GET['id'] ?? '';
    if (empty($id)) {
        jsonResponse(['success' => false, 'message' => 'Charm ID required'], 400);
    }

    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->prepare("DELETE FROM hangify_charms WHERE id = ?");
        $stmt->execute([$id]);
    } else {
        $charms = getJsonData('charms.json', []);
        $charms = array_values(array_filter($charms, fn($c) => $c['id'] !== $id));
        saveJsonData('charms.json', $charms);
    }

    jsonResponse(['success' => true, 'message' => 'Charm deleted successfully']);
}

jsonResponse(['error' => 'Method not allowed'], 405);
