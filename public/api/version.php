<?php
/**
 * HANGIFY™ Software Version & Release Registry API
 * Serves live version details with no-cache headers for instant desktop app updates.
 */
require_once __DIR__ . '/config.php';

header('Cache-Control: no-cache, no-store, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('Expires: 0');

/**
 * The installers are ~250 MB binaries served by GitHub Releases, so their size is read
 * from the GitHub Release API rather than hard-coded here: a hard-coded size goes stale on
 * the next release and the desktop app prints it on its "Download & Update" button.
 * Cached on disk for 15 minutes; if GitHub cannot be reached the caller falls back to the
 * text in version.json, so the API never fails because of this.
 */
function releaseAssetSizeMb(string $repo, string $asset): ?string
{
    $cacheFile = sys_get_temp_dir() . '/hangify-release-sizes.json';
    $sizes = null;
    if (is_readable($cacheFile) && (time() - filemtime($cacheFile) < 900)) {
        $sizes = json_decode((string) file_get_contents($cacheFile), true);
    }
    if (!is_array($sizes)) {
        $ctx = stream_context_create(['http' => [
            'timeout' => 4,
            'header' => "User-Agent: hangify-site\r\nAccept: application/vnd.github+json\r\n",
        ]]);
        $raw = @file_get_contents("https://api.github.com/repos/{$repo}/releases/latest", false, $ctx);
        $release = $raw ? json_decode($raw, true) : null;
        $sizes = [];
        foreach (($release['assets'] ?? []) as $assetRow) {
            if (!empty($assetRow['name']) && isset($assetRow['size'])) {
                $sizes[$assetRow['name']] = (int) $assetRow['size'];
            }
        }
        if ($sizes) {
            @file_put_contents($cacheFile, json_encode($sizes));
        }
    }
    if (empty($sizes[$asset])) {
        return null;
    }
    return round($sizes[$asset] / 1048576) . ' MB';
}

$repo = 'webspear77-hub/Hangify';
$winSize = releaseAssetSizeMb($repo, 'Hangify-win-x64-Setup.exe');
$macSize = releaseAssetSizeMb($repo, 'Hangify-macOS.dmg');

/**
 * The Windows installers are served by this site (windows-release.yml FTPs them into
 * public_html/downloads/), which is far faster for visitors than GitHub on many networks.
 * Built from the request host so the links follow the domain automatically: this endpoint is
 * also read by the desktop app, which needs absolute URLs rather than "/downloads/...".
 * If the host cannot be worked out the JSON fallback below still gives the GitHub copy.
 */
$host = isset($_SERVER['HTTP_HOST']) ? trim((string) $_SERVER['HTTP_HOST']) : '';
$https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$siteBase = $host !== '' ? ($https ? 'https' : 'http') . '://' . $host : '';
$winSetup = $siteBase !== '' ? "{$siteBase}/downloads/Hangify-win-x64-Setup.exe" : '';
$winPortable = $siteBase !== '' ? "{$siteBase}/downloads/Hangify-win-x64-Portable.exe" : '';

$jsonPath = __DIR__ . '/version.json';

if (file_exists($jsonPath)) {
    $data = json_decode(file_get_contents($jsonPath), true);
    if ($data) {
        jsonResponse([
            'success' => true,
            'version' => $data['version'] ?? '2.4.0',
            'buildNumber' => intval($data['buildNumber'] ?? 8),
            'releaseDate' => $data['releaseDate'] ?? date('Y-m-d'),
            'downloadUrl' => $winSetup ?: ($data['downloadUrl'] ?? 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Setup.exe'),
            'installerName' => $data['installerName'] ?? 'Hangify-win-x64-Setup.exe',
            'fileSize' => $winSize ?? ($data['fileSize'] ?? 'See the GitHub Release page'),
            'portableDownloadUrl' => $winPortable ?: ($data['portableDownloadUrl'] ?? 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Portable.exe'),
            'macDownloadUrl' => $data['macDownloadUrl'] ?? 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg',
            'macInstallerName' => $data['macInstallerName'] ?? 'Hangify-macOS.dmg',
            'macFileSize' => $macSize ?? ($data['macFileSize'] ?? 'See the GitHub Release page'),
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
    'downloadUrl' => $winSetup ?: 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-win-x64-Setup.exe',
    'installerName' => 'Hangify-win-x64-Setup.exe',
    'fileSize' => $winSize ?? 'See the GitHub Release page',
    'macDownloadUrl' => 'https://github.com/webspear77-hub/Hangify/releases/latest/download/Hangify-macOS.dmg',
    'macFileSize' => $macSize ?? 'See the GitHub Release page',
    'notes' => 'Hangify v2.4.0 (Build 8)',
    'changelog' => [
        '160+ interactive 3D digital charms with dynamic swinging physics',
        'Instant AI background removal Creator Studio',
        'Hardware-accelerated desktop overlay window'
    ]
]);
