<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $cached = bridge_cache_read('analytics');
    if ($cached !== null) {
        bridge_json(['ok' => true, 'analytics' => bridge_normalize_analytics($cached)]);
    }
    $db = null;
    try {
        $db = bridge_db();
        $cfg = bridge_read_analytics($db);
        $db->close();
        bridge_cache_write('analytics', $cfg);
        bridge_json(['ok' => true, 'analytics' => $cfg]);
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        bridge_json(['ok' => true, 'analytics' => bridge_default_analytics()]);
    }
}

if ($method !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'GET or POST required.'], 405);
}

$user = bridge_require_user();
bridge_require_request_protection();

$raw = file_get_contents('php://input');
$body = is_string($raw) ? json_decode($raw, true) : null;
if (!is_array($body)) {
    bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
}

$gaInput = is_string($body['gaMeasurementId'] ?? null) ? strtoupper(trim($body['gaMeasurementId'])) : '';
if ($gaInput !== '' && !preg_match('/^(G|GT|AW|DC)-[A-Z0-9]{4,20}$/', $gaInput)) {
    bridge_json([
        'ok' => false,
        'error' => 'Enter a valid Google Analytics Measurement ID (for example G-XXXXXXXXXX).',
    ], 400);
}

$gtmInput = is_string($body['gtmId'] ?? null) ? strtoupper(trim($body['gtmId'])) : '';
if ($gtmInput !== '' && !preg_match('/^GTM-[A-Z0-9]{4,20}$/', $gtmInput)) {
    bridge_json([
        'ok' => false,
        'error' => 'Enter a valid Google Tag Manager ID (for example GTM-XXXXXXX).',
    ], 400);
}

try {
    $db = bridge_db();
    $next = bridge_normalize_analytics([
        'gaMeasurementId' => $gaInput,
        'gtmId' => $gtmInput,
        'siteVerification' => is_string($body['siteVerification'] ?? null) ? $body['siteVerification'] : '',
        'siteKitSnippet' => is_string($body['siteKitSnippet'] ?? null) ? $body['siteKitSnippet'] : '',
        'updatedAt' => date('c'),
        'updatedBy' => $user['email'],
    ]);
    $ok = bridge_write_analytics($db, $next);
    $db->close();
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}

if (!$ok) {
    bridge_json(['ok' => false, 'error' => 'Could not save Google Analytics settings.'], 500);
}

bridge_json(['ok' => true, 'analytics' => $next]);
