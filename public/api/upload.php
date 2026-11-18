<?php
/**
 * HANGIFY™ Secure Asset Upload API
 */
require_once __DIR__ . '/config.php';

$headers = getallheaders();
$token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
if (empty($_SESSION['hangify_admin_auth']) && (empty($token) || empty($_SESSION['hangify_auth_token']) || $token !== $_SESSION['hangify_auth_token'])) {
    jsonResponse(['success' => false, 'message' => 'Admin authorization required for uploads'], 401);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || empty($_FILES['file'])) {
    jsonResponse(['success' => false, 'message' => 'No file uploaded'], 400);
}

$file = $_FILES['file'];
$fileName = basename($file['name']);
$fileExt = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

$allowedExts = ['svg', 'png', 'jpg', 'jpeg', 'webp'];
if (!in_array($fileExt, $allowedExts)) {
    jsonResponse(['success' => false, 'message' => 'Only SVG, PNG, JPG, and WebP files are permitted'], 400);
}

if ($file['size'] > 10 * 1024 * 1024) {
    jsonResponse(['success' => false, 'message' => 'File size exceeds 10MB limit'], 400);
}

$safeFileName = preg_replace('/[^a-zA-Z0-9_-]/', '', pathinfo($fileName, PATHINFO_FILENAME));
$newFileName = $safeFileName . '_' . time() . '.' . $fileExt;
$destPath = UPLOAD_DIR . '/' . $newFileName;

if (move_uploaded_file($file['tmp_name'], $destPath)) {
    $publicUrl = '/uploads/' . $newFileName;
    jsonResponse([
        'success' => true,
        'message' => 'File uploaded successfully',
        'url' => $publicUrl,
        'filename' => $newFileName,
    ]);
} else {
    jsonResponse(['success' => false, 'message' => 'Failed to save uploaded file'], 500);
}
