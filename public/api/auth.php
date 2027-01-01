<?php
/**
 * HANGIFY™ Secure Admin Authentication API
 */
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? $_POST['action'] ?? '';

// Default admin credentials
$defaultAdmin = [
    'username' => 'admin',
    'password_hash' => password_hash('HangifyAdmin@2026', PASSWORD_DEFAULT),
];

function getBearerToken(): string {
    $authHeader = '';
    if (!empty($_SERVER['HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (!empty($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $authHeader = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $k => $v) {
            if (strtolower($k) === 'authorization') {
                $authHeader = $v;
                break;
            }
        }
    }
    if (stripos($authHeader, 'Bearer ') === 0) {
        return trim(substr($authHeader, 7));
    }
    return '';
}

function getTokenStore(): array {
    return getJsonData('admin_tokens.json', ['tokens' => []]);
}

function saveAdminToken(string $token, string $username): void {
    $store = getTokenStore();
    $tokens = is_array($store['tokens'] ?? null) ? $store['tokens'] : [];
    // Keep only recent valid tokens (max 10)
    $tokens = array_slice($tokens, -9);
    $tokens[] = [
        'hash' => hash('sha256', $token),
        'username' => $username,
        'createdAt' => gmdate('c'),
    ];
    saveJsonData('admin_tokens.json', ['tokens' => $tokens]);
}

function revokeAdminToken(string $token): void {
    if (!$token) return;
    $targetHash = hash('sha256', $token);
    $store = getTokenStore();
    $tokens = is_array($store['tokens'] ?? null) ? $store['tokens'] : [];
    $filtered = array_values(array_filter($tokens, function ($entry) use ($targetHash) {
        return is_array($entry) && !hash_equals((string)($entry['hash'] ?? ''), $targetHash);
    }));
    saveJsonData('admin_tokens.json', ['tokens' => $filtered]);
}

function isRequestAuthenticated(): bool {
    if (!empty($_SESSION['hangify_admin_auth'])) {
        return true;
    }
    $token = getBearerToken();
    if (!$token) {
        return false;
    }
    if (!empty($_SESSION['hangify_auth_token']) && hash_equals((string)$_SESSION['hangify_auth_token'], $token)) {
        return true;
    }
    $targetHash = hash('sha256', $token);
    $store = getTokenStore();
    $tokens = is_array($store['tokens'] ?? null) ? $store['tokens'] : [];
    foreach ($tokens as $entry) {
        if (is_array($entry) && !empty($entry['hash']) && hash_equals((string)$entry['hash'], $targetHash)) {
            $_SESSION['hangify_admin_auth'] = true;
            $_SESSION['hangify_admin_user'] = (string)($entry['username'] ?? 'admin');
            return true;
        }
    }
    return false;
}

function getAdminUser() {
    global $defaultAdmin;
    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->prepare("SELECT * FROM hangify_admins LIMIT 1");
        $stmt->execute();
        $admin = $stmt->fetch();
        if (!$admin) {
            $insert = $pdo->prepare("INSERT INTO hangify_admins (username, password_hash) VALUES (?, ?)");
            $insert->execute([$defaultAdmin['username'], $defaultAdmin['password_hash']]);
            return $defaultAdmin;
        }
        return $admin;
    } else {
        return getJsonData('admin.json', $defaultAdmin);
    }
}

function updateAdminPassword($newPassword) {
    $hash = password_hash($newPassword, PASSWORD_DEFAULT);
    $pdo = getDbConnection();
    if ($pdo) {
        $stmt = $pdo->prepare("UPDATE hangify_admins SET password_hash = ? WHERE username = 'admin'");
        $stmt->execute([$hash]);
    } else {
        $admin = getAdminUser();
        $admin['password_hash'] = $hash;
        saveJsonData('admin.json', $admin);
    }
    return true;
}

// -------------------------------------------------------------
// Route actions
// -------------------------------------------------------------

if ($action === 'login') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $username = trim($input['username'] ?? '');
    $password = trim($input['password'] ?? '');

    $admin = getAdminUser();

    if ($username === $admin['username'] && password_verify($password, $admin['password_hash'])) {
        $token = bin2hex(random_bytes(24));
        $_SESSION['hangify_admin_auth'] = true;
        $_SESSION['hangify_admin_user'] = $username;
        $_SESSION['hangify_auth_token'] = $token;
        saveAdminToken($token, $username);

        jsonResponse([
            'success' => true,
            'message' => 'Authentication successful',
            'token' => $token,
            'username' => $username,
        ]);
    } else {
        jsonResponse([
            'success' => false,
            'message' => 'Invalid username or password',
        ], 401);
    }
}

if ($action === 'check') {
    $isLoggedIn = isRequestAuthenticated();
    jsonResponse([
        'authenticated' => (bool)$isLoggedIn,
        'username' => $isLoggedIn ? ($_SESSION['hangify_admin_user'] ?? 'admin') : null,
        'databaseConnected' => getDbConnection() !== null,
    ]);
}

if ($action === 'logout') {
    $token = getBearerToken();
    revokeAdminToken($token);
    unset($_SESSION['hangify_admin_auth']);
    unset($_SESSION['hangify_admin_user']);
    unset($_SESSION['hangify_auth_token']);
    @session_destroy();
    jsonResponse(['success' => true, 'message' => 'Logged out successfully']);
}

if ($action === 'change_password') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $currentPassword = (string)($input['current_password'] ?? '');
    $newPassword = (string)($input['new_password'] ?? '');

    if ($currentPassword === '' || $newPassword === '') {
        jsonResponse(['success' => false, 'message' => 'Current and new passwords are required.'], 400);
    }

    $admin = getAdminUser();
    if (!password_verify($currentPassword, $admin['password_hash'])) {
        jsonResponse(['success' => false, 'message' => 'Current password incorrect'], 400);
    }
    if (strlen($newPassword) < 6) {
        jsonResponse(['success' => false, 'message' => 'New password must be at least 6 characters'], 400);
    }

    updateAdminPassword($newPassword);

    // Refresh session & token so the admin stays signed in after changing password
    $newToken = bin2hex(random_bytes(24));
    $_SESSION['hangify_admin_auth'] = true;
    $_SESSION['hangify_admin_user'] = (string)($admin['username'] ?? 'admin');
    $_SESSION['hangify_auth_token'] = $newToken;
    saveAdminToken($newToken, (string)($admin['username'] ?? 'admin'));

    jsonResponse([
        'success' => true,
        'message' => 'Password updated successfully!',
        'token' => $newToken,
    ]);
}

jsonResponse(['message' => 'Hangify Auth API active'], 200);
