<?php
/**
 * HANGIFY™ Software Version & Release Registry API
 * Serves live version details with no-cache headers for instant desktop app updates.
 */
require_once __DIR__ . '/config.php';

header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

$jsonPath = __DIR__ . '/version.json';

if (file_exists($jsonPath)) {
    $data = json_decode(file_get_contents($jsonPath), true);
    if ($data) {
        jsonResponse([
            'success' => true,
            'version' => $data['version'] ?? '2.4.0',
            'buildNumber' => intval($data['buildNumber'] ?? 8),
            'releaseDate' => $data['releaseDate'] ?? date('Y-m-d'),
            'downloadUrl' => $data['downloadUrl'] ?? 'https://dainty-lightskyblue-gull-75.hostingersite.com/downloads/Hangify-win-x64-Setup.exe',
            'installerName' => $data['installerName'] ?? 'Hangify-win-x64-Setup.exe',
            'fileSize' => $data['fileSize'] ?? '412 MB',
            'macDownloadUrl' => $data['macDownloadUrl'] ?? 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg',
            'macInstallerName' => $data['macInstallerName'] ?? 'Hangify-macOS.dmg',
            'macFileSize' => $data['macFileSize'] ?? 'Not measured yet - see the GitHub Release page',
            'notes' => $data['notes'] ?? 'Official release with 160+ charms.',
            'changelog' => $data['changelog'] ?? []
        ]);
        exit;
    }
}

// Fallback response if version.json is missing
jsonResponse([
    'success' => true,
    'version' => '2.4.0',
    'buildNumber' => 8,
    'releaseDate' => date('Y-m-d'),
    'downloadUrl' => 'https://dainty-lightskyblue-gull-75.hostingersite.com/downloads/Hangify-win-x64-Setup.exe',
    'installerName' => 'Hangify-win-x64-Setup.exe',
    'fileSize' => '412 MB',
    'notes' => 'Hangify v2.4.0 (Build 8)',
    'changelog' => [
        '160+ interactive 3D digital charms with dynamic swinging physics',
        'Instant AI background removal Creator Studio',
        'Hardware-accelerated desktop overlay window'
    ]
]);
