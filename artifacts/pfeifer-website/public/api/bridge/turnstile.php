<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $isAdmin = bridge_current_user() !== null;
    if (!$isAdmin) {
        $cached = bridge_cache_read('turnstile-public');
        if ($cached !== null) {
            bridge_json([
                'ok' => true,
                'turnstile' => [
                    'enabled' => (bool) ($cached['enabled'] ?? false),
                    'siteKey' => is_string($cached['siteKey'] ?? null) ? trim($cached['siteKey']) : '',
                ],
            ]);
        }
    }

    $db = null;
    try {
        $db = bridge_db();
        $cfg = bridge_read_turnstile($db);
        $db->close();
        $public = bridge_turnstile_public_view($cfg);
        bridge_cache_write('turnstile-public', $public);
        bridge_json([
            'ok' => true,
            'turnstile' => $isAdmin ? bridge_turnstile_admin_view($cfg) : $public,
        ]);
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        $fallback = bridge_default_turnstile();
        bridge_json([
            'ok' => true,
            'turnstile' => $isAdmin
                ? bridge_turnstile_admin_view($fallback)
                : bridge_turnstile_public_view($fallback),
        ]);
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

$action = is_string($body['action'] ?? null) ? trim($body['action']) : 'save';

if ($action === 'verify') {
    $db = null;
    try {
        $db = bridge_db();
        $existing = bridge_read_turnstile($db);
        $db->close();
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
    }

    $secret = is_string($body['secretKey'] ?? null) && trim($body['secretKey']) !== ''
        ? trim($body['secretKey'])
        : $existing['secretKey'];
    $token = is_string($body['token'] ?? null) ? trim($body['token']) : '';

    if ($secret === '') {
        bridge_json([
            'ok' => false,
            'verified' => false,
            'error' => 'Enter and save your Cloudflare Turnstile Secret Key first.',
        ], 400);
    }

    if ($token === '') {
        // Probe Cloudflare with a synthetic token to verify connectivity & Secret Key validity.
        $probe = bridge_verify_turnstile_token($secret, 'pfeifer-admin-probe');
        if (in_array('invalid-input-secret', $probe['errorCodes'], true)) {
            bridge_json([
                'ok' => true,
                'verified' => false,
                'secretValid' => false,
                'error' => 'Cloudflare rejected the Secret Key (invalid-input-secret). Double-check the Secret Key from your Turnstile widget.',
                'errorCodes' => $probe['errorCodes'],
            ]);
        }
        if (in_array('network-error', $probe['errorCodes'], true)) {
            bridge_json([
                'ok' => true,
                'verified' => false,
                'secretValid' => false,
                'error' => $probe['error'] ?? 'Could not reach Cloudflare from this server.',
                'errorCodes' => $probe['errorCodes'],
            ]);
        }
        bridge_json([
            'ok' => true,
            'verified' => false,
            'secretValid' => true,
            'message' => 'Secret Key was accepted by Cloudflare. Complete the Turnstile test box above and click Verify again to confirm your Site Key and domain too.',
            'errorCodes' => $probe['errorCodes'],
        ]);
    }

    $result = bridge_verify_turnstile_token($secret, $token, $_SERVER['REMOTE_ADDR'] ?? null);
    if ($result['ok']) {
        bridge_json([
            'ok' => true,
            'verified' => true,
            'secretValid' => true,
            'hostname' => $result['hostname'],
            'challengeTs' => $result['challengeTs'],
            'message' => 'Verified! Cloudflare accepted both your Site Key and Secret Key'
                . ($result['hostname'] ? ' for ' . $result['hostname'] : '') . '.',
        ]);
    }

    $detail = $result['errorCodes'] !== [] ? ' (' . implode(', ', $result['errorCodes']) . ')' : '';
    bridge_json([
        'ok' => true,
        'verified' => false,
        'secretValid' => !in_array('invalid-input-secret', $result['errorCodes'], true),
        'error' => 'Cloudflare verification failed' . $detail . '.',
        'errorCodes' => $result['errorCodes'],
    ]);
}

// Save credentials
$siteKey = trim((string) ($body['siteKey'] ?? ''));
$secretInput = is_string($body['secretKey'] ?? null) ? trim($body['secretKey']) : '';
$clearSecret = (bool) ($body['clearSecret'] ?? false);
$enabled = (bool) ($body['enabled'] ?? false);

if ($siteKey !== '' && !preg_match('/^[a-zA-Z0-9_-]{8,120}$/', $siteKey)) {
    bridge_json(['ok' => false, 'error' => 'Site Key contains unexpected characters.'], 400);
}
if ($secretInput !== '' && !preg_match('/^[a-zA-Z0-9_-]{8,160}$/', $secretInput)) {
    bridge_json(['ok' => false, 'error' => 'Secret Key contains unexpected characters.'], 400);
}

try {
    $db = bridge_db();
    $existing = bridge_read_turnstile($db);
    $nextSecret = $clearSecret
        ? ''
        : ($secretInput !== '' ? $secretInput : $existing['secretKey']);

    if ($enabled && ($siteKey === '' || $nextSecret === '')) {
        $db->close();
        bridge_json([
            'ok' => false,
            'error' => 'Both a Site Key and a Secret Key are required before enabling Turnstile.',
        ], 400);
    }

    $next = [
        'enabled' => $enabled,
        'siteKey' => $siteKey,
        'secretKey' => $nextSecret,
        'updatedAt' => date('c'),
        'updatedBy' => $user['email'],
    ];
    $ok = bridge_write_turnstile($db, $next);
    $db->close();
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}

if (!$ok) {
    bridge_json(['ok' => false, 'error' => 'Could not save Turnstile settings.'], 500);
}

bridge_json(['ok' => true, 'turnstile' => bridge_turnstile_admin_view($next)]);
