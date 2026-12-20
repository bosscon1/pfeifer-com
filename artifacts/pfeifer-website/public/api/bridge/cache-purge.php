<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'POST required.'], 405);
}

bridge_require_user();
bridge_require_request_protection();

/**
 * Purge SiteGround NGINX Dynamic Cache for the current host using the same
 * local PURGE request that SiteGround's Speed Optimizer plugin issues.
 */
function bridge_purge_siteground_cache(string $host): array
{
    $cleanHost = strtolower(trim(preg_replace('/:\d+$/', '', $host) ?? ''));
    if ($cleanHost === '' || !preg_match('/^[a-z0-9.-]+$/', $cleanHost)) {
        return ['purged' => false, 'status' => 'Invalid host header.'];
    }

    $targets = [
        ['path' => '/(.*)', 'extra' => "X-Purge-Method: regex\r\n"],
        ['path' => '/', 'extra' => ''],
    ];

    $lastStatus = 'SiteGround cache socket unavailable.';
    foreach ($targets as $target) {
        $errno = 0;
        $errstr = '';
        $fp = @fsockopen('127.0.0.1', 80, $errno, $errstr, 2.0);
        if (!$fp) {
            $lastStatus = $errstr !== '' ? $errstr : 'Could not connect to local cache proxy.';
            continue;
        }
        stream_set_timeout($fp, 2);
        $req = sprintf(
            "PURGE %s HTTP/1.0\r\nHost: %s\r\n%sConnection: Close\r\n\r\n",
            $target['path'],
            $cleanHost,
            $target['extra']
        );
        fwrite($fp, $req);
        $line = trim((string) fgets($fp, 256));
        fclose($fp);

        if ($line !== '') {
            $lastStatus = $line;
        }
        if (preg_match('/^HTTP\/\d\.\d\s+(200|204|404)\b/', $line)) {
            return ['purged' => true, 'status' => $line];
        }
    }

    return ['purged' => false, 'status' => $lastStatus];
}

$host = (string) ($_SERVER['HTTP_HOST'] ?? '');
$sg = bridge_purge_siteground_cache($host);
$opcacheReset = function_exists('opcache_reset') ? @opcache_reset() : false;

bridge_json([
    'ok' => true,
    'dynamicCachePurged' => (bool) $sg['purged'],
    'dynamicCacheStatus' => (string) $sg['status'],
    'opcacheReset' => (bool) $opcacheReset,
    'message' => $sg['purged']
        ? 'SiteGround Dynamic Cache and browser cache cleared.'
        : 'Browser cache cleared (SiteGround Dynamic Cache did not confirm purge).',
]);
