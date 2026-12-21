<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $cached = bridge_cache_read('site-contact');
    if ($cached !== null) {
        bridge_json(['ok' => true, 'contact' => bridge_normalize_site_contact($cached)]);
    }
    $db = null;
    try {
        $db = bridge_db();
        $contact = bridge_read_site_contact($db);
        $db->close();
        bridge_cache_write('site-contact', $contact);
        bridge_json(['ok' => true, 'contact' => $contact]);
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        bridge_json(['ok' => true, 'contact' => bridge_default_site_contact()]);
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

$email = trim((string) ($body['email'] ?? ''));
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    bridge_json(['ok' => false, 'error' => 'Enter a valid email address.'], 400);
}

$ccRaw = null;
if (array_key_exists('ccEmails', $body)) {
    $ccRaw = trim((string) $body['ccEmails']);
    if ($ccRaw !== '') {
        $tokens = preg_split('/[,;]+/', str_replace(["\r", "\n"], ' ', $ccRaw)) ?: [];
        foreach ($tokens as $tok) {
            $addr = trim($tok);
            if ($addr !== '' && !filter_var($addr, FILTER_VALIDATE_EMAIL)) {
                bridge_json(['ok' => false, 'error' => 'Invalid CC email address: ' . $addr], 400);
            }
        }
    }
}

try {
    $db = bridge_db();
    $existing = bridge_read_site_contact($db);
    $next = bridge_normalize_site_contact([
        'phone' => array_key_exists('phone', $body) ? (string) $body['phone'] : $existing['phone'],
        'email' => $email,
        'ccEmails' => $ccRaw !== null ? $ccRaw : $existing['ccEmails'],
        'addressLine' => array_key_exists('addressLine', $body) ? (string) $body['addressLine'] : $existing['addressLine'],
        'cityLine' => array_key_exists('cityLine', $body) ? (string) $body['cityLine'] : $existing['cityLine'],
        'hours' => array_key_exists('hours', $body) ? (string) $body['hours'] : $existing['hours'],
        'serviceArea' => array_key_exists('serviceArea', $body) ? (string) $body['serviceArea'] : $existing['serviceArea'],
        'watermarkText' => array_key_exists('watermarkText', $body) ? (string) $body['watermarkText'] : $existing['watermarkText'],
        'watermarkSize' => array_key_exists('watermarkSize', $body) ? $body['watermarkSize'] : $existing['watermarkSize'],
        'watermarkOpacity' => array_key_exists('watermarkOpacity', $body) ? $body['watermarkOpacity'] : $existing['watermarkOpacity'],
        'updatedAt' => date('c'),
        'updatedBy' => $user['email'],
    ]);
    $ok = bridge_write_site_contact($db, $next);
    $db->close();
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}

if (!$ok) {
    error_log('[pfeifer bridge] Failed to write site contact settings.');
    bridge_json(['ok' => false, 'error' => 'Could not save office contact details.'], 500);
}

bridge_json(['ok' => true, 'contact' => $next]);
