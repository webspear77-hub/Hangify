<?php
/**
 * HANGIFY™ Real-Time Traffic & Download Analytics API
 */
require_once __DIR__ . '/config.php';

$action = $_GET['action'] ?? $_POST['action'] ?? 'track';

/**
 * Public Endpoint: Track Event (Pageview, Software Download, etc.)
 */
if ($action === 'track') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    
    $eventType = trim($input['event'] ?? 'page_view');
    $eventData = $input['data'] ?? [];
    $platform = trim($input['platform'] ?? ($eventData['platform'] ?? 'windows-x64'));
    
    // Privacy-safe IP hashing
    $ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
    $ipHash = hash('sha256', $ip . date('Y-m-d'));
    $userAgent = substr($_SERVER['HTTP_USER_AGENT'] ?? 'Unknown', 0, 250);
    $timestamp = date('Y-m-d H:i:s');

    $pdo = getDbConnection();
    if ($pdo) {
        try {
            $stmt = $pdo->prepare("INSERT INTO hangify_analytics (event_type, event_data, ip_hash, user_agent, platform, created_at) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $eventType,
                json_encode($eventData),
                $ipHash,
                $userAgent,
                $platform,
                $timestamp
            ]);
        } catch (Exception $e) {
            // DB insert fail fallback
        }
    } else {
        // Fallback JSON log
        $events = getJsonData('analytics.json', []);
        $events[] = [
            'id' => uniqid(),
            'event_type' => $eventType,
            'event_data' => $eventData,
            'ip_hash' => $ipHash,
            'user_agent' => $userAgent,
            'platform' => $platform,
            'created_at' => $timestamp,
        ];
        // Keep last 3000 events to prevent massive file
        if (count($events) > 3000) {
            $events = array_slice($events, -3000);
        }
        saveJsonData('analytics.json', $events);
    }

    jsonResponse(['success' => true, 'tracked' => $eventType]);
}

/**
 * Protected Endpoint: Get Analytics Dashboard Stats
 */
if ($action === 'stats') {
    // Check auth
    $headers = getallheaders();
    $token = str_replace('Bearer ', '', $headers['Authorization'] ?? '');
    if (empty($_SESSION['hangify_admin_auth']) && (empty($token) || empty($_SESSION['hangify_auth_token']) || $token !== $_SESSION['hangify_auth_token'])) {
        jsonResponse(['success' => false, 'message' => 'Unauthorized access'], 401);
    }

    $pdo = getDbConnection();
    $today = date('Y-m-d');
    $sevenDaysAgo = date('Y-m-d', strtotime('-7 days'));
    $fourteenDaysAgo = date('Y-m-d', strtotime('-14 days'));

    if ($pdo) {
        // 1. Total & Today Traffic
        $totalViews = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'page_view'")->fetchColumn();
        $todayViews = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'page_view' AND DATE(created_at) = '$today'")->fetchColumn();
        $uniqueVisitors = (int)$pdo->query("SELECT COUNT(DISTINCT ip_hash) FROM hangify_analytics WHERE event_type = 'page_view'")->fetchColumn();
        $todayUnique = (int)$pdo->query("SELECT COUNT(DISTINCT ip_hash) FROM hangify_analytics WHERE event_type = 'page_view' AND DATE(created_at) = '$today'")->fetchColumn();

        // 2. Software Downloads
        $totalDownloads = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'download'")->fetchColumn();
        $todayDownloads = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'download' AND DATE(created_at) = '$today'")->fetchColumn();
        $sevenDaysDownloads = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'download' AND DATE(created_at) >= '$sevenDaysAgo'")->fetchColumn();

        // 3. Downloads by Platform
        $platformStmt = $pdo->query("SELECT platform, COUNT(*) as count FROM hangify_analytics WHERE event_type = 'download' GROUP BY platform");
        $platformStats = $platformStmt->fetchAll(PDO::FETCH_KEY_PAIR);

        // 4. Daily Chart Data (Past 14 days)
        $dailyData = [];
        for ($i = 13; $i >= 0; $i--) {
            $dayStr = date('Y-m-d', strtotime("-$i days"));
            $dayLabel = date('M d', strtotime("-$i days"));
            
            $dayViews = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'page_view' AND DATE(created_at) = '$dayStr'")->fetchColumn();
            $dayDl = (int)$pdo->query("SELECT COUNT(*) FROM hangify_analytics WHERE event_type = 'download' AND DATE(created_at) = '$dayStr'")->fetchColumn();
            
            $dailyData[] = [
                'date' => $dayStr,
                'label' => $dayLabel,
                'views' => $dayViews,
                'downloads' => $dayDl,
            ];
        }

        // 5. Recent Download Logs
        $recentDownloadsStmt = $pdo->query("SELECT id, platform, user_agent, created_at FROM hangify_analytics WHERE event_type = 'download' ORDER BY id DESC LIMIT 15");
        $recentDownloads = $recentDownloadsStmt->fetchAll();

    } else {
        // Fallback JSON Aggregation
        $events = getJsonData('analytics.json', []);
        
        $totalViews = 0;
        $todayViews = 0;
        $uniqueVisitorsMap = [];
        $todayUniqueMap = [];
        $totalDownloads = 0;
        $todayDownloads = 0;
        $sevenDaysDownloads = 0;
        $platformStats = [];
        $recentDownloads = [];

        $dailyStatsMap = [];
        for ($i = 13; $i >= 0; $i--) {
            $d = date('Y-m-d', strtotime("-$i days"));
            $dailyStatsMap[$d] = ['views' => 0, 'downloads' => 0, 'label' => date('M d', strtotime("-$i days"))];
        }

        foreach ($events as $e) {
            $eDate = substr($e['created_at'], 0, 10);
            $type = $e['event_type'] ?? '';
            $ip = $e['ip_hash'] ?? '';
            $plat = $e['platform'] ?? 'windows-x64';

            if ($type === 'page_view') {
                $totalViews++;
                $uniqueVisitorsMap[$ip] = true;
                if ($eDate === $today) {
                    $todayViews++;
                    $todayUniqueMap[$ip] = true;
                }
                if (isset($dailyStatsMap[$eDate])) {
                    $dailyStatsMap[$eDate]['views']++;
                }
            } elseif ($type === 'download') {
                $totalDownloads++;
                if ($eDate === $today) $todayDownloads++;
                if ($eDate >= $sevenDaysAgo) $sevenDaysDownloads++;
                $platformStats[$plat] = ($platformStats[$plat] ?? 0) + 1;

                if (isset($dailyStatsMap[$eDate])) {
                    $dailyStatsMap[$eDate]['downloads']++;
                }

                if (count($recentDownloads) < 15) {
                    $recentDownloads[] = [
                        'id' => $e['id'] ?? uniqid(),
                        'platform' => $plat,
                        'user_agent' => $e['user_agent'] ?? 'Browser',
                        'created_at' => $e['created_at'] ?? date('Y-m-d H:i:s'),
                    ];
                }
            }
        }

        $uniqueVisitors = count($uniqueVisitorsMap);
        $todayUnique = count($todayUniqueMap);

        $dailyData = [];
        foreach ($dailyStatsMap as $dayStr => $data) {
            $dailyData[] = [
                'date' => $dayStr,
                'label' => $data['label'],
                'views' => $data['views'],
                'downloads' => $data['downloads'],
            ];
        }
    }

    jsonResponse([
        'success' => true,
        'summary' => [
            'totalViews' => $totalViews,
            'todayViews' => $todayViews,
            'uniqueVisitors' => $uniqueVisitors,
            'todayUnique' => $todayUnique,
            'totalDownloads' => $totalDownloads,
            'todayDownloads' => $todayDownloads,
            'sevenDaysDownloads' => $sevenDaysDownloads,
        ],
        'platforms' => $platformStats,
        'dailyTrend' => $dailyData,
        'recentDownloads' => $recentDownloads,
    ]);
}

jsonResponse(['error' => 'Invalid action'], 400);
