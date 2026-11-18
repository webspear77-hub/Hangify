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
        $admins = getJsonData('admin.json', $defaultAdmin);
        return $admins;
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
        $_SESSION['hangify_admin_auth'] = true;
        $_SESSION['hangify_admin_user'] = $username;
        $_SESSION['hangify_auth_token'] = bin2hex(random_bytes(24));

        jsonResponse([
            'success' => true,
            'message' => 'Authentication successful',
            'token' => $_SESSION['hangify_auth_token'],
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
    $headers = getallheaders();
    $authHeader = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $authHeader);

    $isLoggedIn = !empty($_SESSION['hangify_admin_auth']) || (!empty($token) && !empty($_SESSION['hangify_auth_token']) && $token === $_SESSION['hangify_auth_token']);

    jsonResponse([
        'authenticated' => (bool)$isLoggedIn,
        'username' => $isLoggedIn ? ($_SESSION['hangify_admin_user'] ?? 'admin') : null,
        'databaseConnected' => getDbConnection() !== null,
    ]);
}

if ($action === 'logout') {
    unset($_SESSION['hangify_admin_auth']);
    unset($_SESSION['hangify_admin_user']);
    unset($_SESSION['hangify_auth_token']);
    session_destroy();
    jsonResponse(['success' => true, 'message' => 'Logged out successfully']);
}

if ($action === 'change_password') {
    if (empty($_SESSION['hangify_admin_auth'])) {
        jsonResponse(['success' => false, 'message' => 'Unauthorized'], 401);
    }
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $currentPassword = $input['current_password'] ?? '';
    $newPassword = $input['new_password'] ?? '';

    $admin = getAdminUser();
    if (!password_verify($currentPassword, $admin['password_hash'])) {
        jsonResponse(['success' => false, 'message' => 'Current password incorrect'], 400);
    }
    if (strlen($newPassword) < 6) {
        jsonResponse(['success' => false, 'message' => 'New password must be at least 6 characters'], 400);
    }

    updateAdminPassword($newPassword);
    jsonResponse(['success' => true, 'message' => 'Password updated successfully!']);
}

jsonResponse(['message' => 'Hangify Auth API active'], 200);
