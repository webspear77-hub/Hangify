<?php
/**
 * Hangify One-Time Activation Key API (1 key = 1 PC)
 *
 * Actions:
 *   POST ?action=issue     { name, email, platform } -> creates a unique HG-XXXX-XXXX-XXXX key
 *   POST ?action=activate  { key, deviceId }         -> locks key to this PC's hashed device ID
 *   POST ?action=verify    { key, deviceId }         -> checks if key is bound to this PC
 *   POST ?action=uninstall { key, deviceId }         -> records uninstall timestamp for this PC
 *   GET  ?action=list                                -> lists issued keys with status & dates
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed.']);
    exit;
}

$action = isset($_GET['action']) ? trim($_GET['action']) : '';
$raw = file_get_contents('php://input');
$body = json_decode($raw ?: '{}', true);
if (!is_array($body)) {
    $body = [];
}

$dataDir = __DIR__ . '/data';
$dataFile = $dataDir . '/licenses.json';

if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0750, true);
}

function generateKey(): string {
    $alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    $len = strlen($alphabet);
    $groups = [];
    for ($g = 0; $g < 3; $g++) {
        $part = '';
        $bytes = random_bytes(4);
        for ($i = 0; $i < 4; $i++) {
            $part .= $alphabet[ord($bytes[$i]) % $len];
        }
        $groups[] = $part;
    }
    return 'HG-' . implode('-', $groups);
}

function withStore(string $dataFile, callable $fn): void {
    $fp = @fopen($dataFile, 'c+');
    if (!$fp) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'License storage unavailable.']);
        exit;
    }
    if (!flock($fp, LOCK_EX)) {
        fclose($fp);
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Could not lock license storage.']);
        exit;
    }

    $contents = stream_get_contents($fp);
    $store = json_decode($contents ?: '{}', true);
    if (!is_array($store)) {
        $store = [];
    }

    $result = $fn($store);
    $save = $result['save'] ?? false;
    $status = $result['status'] ?? 200;
    $payload = $result['payload'] ?? ['success' => false];

    if ($save) {
        rewind($fp);
        ftruncate($fp, 0);
        fwrite($fp, json_encode($store, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
        fflush($fp);
    }

    flock($fp, LOCK_UN);
    fclose($fp);

    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($action === 'issue') {
    $name = trim(strip_tags((string)($body['name'] ?? '')));
    $name = substr($name, 0, 120);
    $email = strtolower(trim((string)($body['email'] ?? '')));
    $platform = trim((string)($body['platform'] ?? 'windows'));

    if (!$name) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Please enter your name.']);
        exit;
    }

    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Please enter a valid email address.']);
        exit;
    }

    withStore($dataFile, function (array &$store) use ($name, $email, $platform) {
        do {
            $key = generateKey();
        } while (isset($store[$key]));

        $store[$key] = [
            'key' => $key,
            'name' => $name,
            'email' => $email,
            'platform' => substr($platform, 0, 32),
            'deviceId' => null,
            'createdAt' => gmdate('c'),
            'activatedAt' => null,
            'uninstalledAt' => null,
        ];

        return [
            'save' => true,
            'status' => 200,
            'payload' => [
                'success' => true,
                'key' => $key,
                'name' => $name,
                'email' => $email,
            ],
        ];
    });
}

if ($action === 'list') {
    withStore($dataFile, function (array &$store) {
        $items = [];
        $activatedCount = 0;
        $uninstalledCount = 0;

        foreach ($store as $row) {
            if (!is_array($row)) continue;
            $hasDevice = !empty($row['deviceId']);
            $isUninstalled = !empty($row['uninstalledAt']);
            if ($isUninstalled) {
                $uninstalledCount++;
            } elseif ($hasDevice) {
                $activatedCount++;
            }
            $items[] = [
                'key' => (string)($row['key'] ?? ''),
                'name' => (string)($row['name'] ?? ''),
                'email' => (string)($row['email'] ?? ''),
                'platform' => (string)($row['platform'] ?? 'windows'),
                'activated' => $hasDevice,
                'uninstalled' => $isUninstalled,
                'createdAt' => (string)($row['createdAt'] ?? ''),
                'activatedAt' => $row['activatedAt'] ?? null,
                'uninstalledAt' => $row['uninstalledAt'] ?? null,
            ];
        }

        usort($items, function ($a, $b) {
            return strcmp($b['createdAt'], $a['createdAt']);
        });

        $total = count($items);
        return [
            'save' => false,
            'status' => 200,
            'payload' => [
                'success' => true,
                'summary' => [
                    'total' => $total,
                    'activated' => $activatedCount,
                    'uninstalled' => $uninstalledCount,
                    'pending' => max(0, $total - $activatedCount - $uninstalledCount),
                ],
                'licenses' => $items,
            ],
        ];
    });
}

if ($action === 'activate') {
    $key = strtoupper(trim((string)($body['key'] ?? '')));
    $deviceId = trim((string)($body['deviceId'] ?? ''));

    if (!$key || !$deviceId || strlen($deviceId) < 16) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Activation key and device ID are required.']);
        exit;
    }

    withStore($dataFile, function (array &$store) use ($key, $deviceId) {
        if (!isset($store[$key])) {
            return [
                'save' => false,
                'status' => 404,
                'payload' => [
                    'success' => false,
                    'error' => 'Invalid activation key. Please download Hangify from the official website to get your own key.',
                ],
            ];
        }

        $record = &$store[$key];

        if ($record['deviceId'] === null || $record['deviceId'] === '') {
            $record['deviceId'] = $deviceId;
            $record['activatedAt'] = gmdate('c');
            $record['uninstalledAt'] = null;
            return [
                'save' => true,
                'status' => 200,
                'payload' => [
                    'success' => true,
                    'status' => 'activated',
                    'key' => $key,
                    'email' => $record['email'] ?? '',
                ],
            ];
        }

        if (hash_equals((string)$record['deviceId'], $deviceId)) {
            $wasUninstalled = !empty($record['uninstalledAt']);
            if ($wasUninstalled) {
                $record['uninstalledAt'] = null;
            }
            return [
                'save' => $wasUninstalled,
                'status' => 200,
                'payload' => [
                    'success' => true,
                    'status' => $wasUninstalled ? 'reactivated' : 'already_activated',
                    'key' => $key,
                    'email' => $record['email'] ?? '',
                ],
            ];
        }

        return [
            'save' => false,
            'status' => 403,
            'payload' => [
                'success' => false,
                'error' => 'This key is already used on another PC. Each key works on 1 PC only — please get your own free key from the Hangify website.',
            ],
        ];
    });
}

if ($action === 'verify') {
    $key = strtoupper(trim((string)($body['key'] ?? '')));
    $deviceId = trim((string)($body['deviceId'] ?? ''));

    if (!$key || !$deviceId) {
        http_response_code(400);
        echo json_encode(['valid' => false, 'error' => 'Missing key or device ID.']);
        exit;
    }

    withStore($dataFile, function (array &$store) use ($key, $deviceId) {
        if (!isset($store[$key]) || !hash_equals((string)($store[$key]['deviceId'] ?? ''), $deviceId)) {
            return [
                'save' => false,
                'status' => 403,
                'payload' => [
                    'valid' => false,
                    'error' => 'License is not valid for this PC.',
                ],
            ];
        }
        return [
            'save' => false,
            'status' => 200,
            'payload' => ['valid' => true],
        ];
    });
}

if ($action === 'uninstall') {
    $key = strtoupper(trim((string)($body['key'] ?? '')));
    $deviceId = trim((string)($body['deviceId'] ?? ($body['deviceIdHash'] ?? '')));

    if (!$key || !$deviceId) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Missing key or device ID.']);
        exit;
    }

    withStore($dataFile, function (array &$store) use ($key, $deviceId) {
        if (!isset($store[$key])) {
            return [
                'save' => false,
                'status' => 404,
                'payload' => ['success' => false, 'error' => 'Activation key not found.'],
            ];
        }

        $record = &$store[$key];
        if (!empty($record['deviceId']) && !hash_equals((string)$record['deviceId'], $deviceId)) {
            return [
                'save' => false,
                'status' => 403,
                'payload' => ['success' => false, 'error' => 'Device ID mismatch.'],
            ];
        }

        $record['uninstalledAt'] = gmdate('c');
        return [
            'save' => true,
            'status' => 200,
            'payload' => [
                'success' => true,
                'status' => 'uninstalled',
                'key' => $key,
                'uninstalledAt' => $record['uninstalledAt'],
            ],
        ];
    });
}

http_response_code(400);
echo json_encode(['success' => false, 'error' => 'Unknown action.']);
