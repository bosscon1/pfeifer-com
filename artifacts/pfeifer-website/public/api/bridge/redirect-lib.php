<?php
declare(strict_types=1);
// Records missing pages and counts how often admin redirects are used.
// Visitors must never be held up or shown an error because of this.
require_once __DIR__ . '/lib.php';

const BRIDGE_404_LIMIT = 1000;

function bridge_visit_path(): string
{
    $path = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
    return strtolower(rawurldecode((string) preg_replace('#/{2,}#', '/', $path)));
}

/** Where admin sends this address, or '' when it has no redirect. */
function bridge_redirect_target(string $path): string
{
    if (!preg_match('#^/[a-z0-9_./-]+$#', $path) || str_contains($path, '..')) {
        return '';
    }
    $file = dirname(__DIR__, 2) . '/uploads/redirects' . $path . '_to';
    return is_file($file) ? trim((string) file_get_contents($file)) : '';
}

function bridge_visits_ensure_tables(mysqli $db): void
{
    $db->query(
        'CREATE TABLE IF NOT EXISTS pfeifer_404_log (
            path VARCHAR(300) NOT NULL PRIMARY KEY,
            hits INT NOT NULL DEFAULT 1,
            first_seen DATETIME NOT NULL,
            last_seen DATETIME NOT NULL,
            INDEX idx_last_seen (last_seen)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin'
    );
    $db->query(
        'CREATE TABLE IF NOT EXISTS pfeifer_redirect_hits (
            path VARCHAR(300) NOT NULL PRIMARY KEY,
            hits INT NOT NULL DEFAULT 1,
            last_used DATETIME NOT NULL
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin'
    );
}

/** Break-in probes and leftover files would bury the pages people really miss. */
function bridge_visit_is_noise(string $path): bool
{
    return $path === '/' || strlen($path) > 300 || !mb_check_encoding($path, 'UTF-8')
        || preg_match('#^/(admin|login|api|assets|uploads|auth|internal|_serverfn|cgi-bin)(/|$)#', $path)
        || preg_match('#(^|/)(\.|wp-|xmlrpc|phpmyadmin)#', $path)
        || preg_match('#\.(php\d?|env|sql|zip|gz|bak|ini|ya?ml|aspx?|jsp|cgi|map)/?$#', $path)
        || preg_match('#(favicon|apple-touch-icon)#', $path);
}

function bridge_record_visit(string $table, string $path): void
{
    $db = null;
    try {
        $db = bridge_db();
        bridge_visits_ensure_tables($db);
        if ($table === 'redirect') {
            $stmt = $db->prepare(
                'INSERT INTO pfeifer_redirect_hits (path, last_used) VALUES (?, UTC_TIMESTAMP())
                 ON DUPLICATE KEY UPDATE hits = hits + 1, last_used = UTC_TIMESTAMP()'
            );
        } else {
            $stmt = $db->prepare(
                'INSERT INTO pfeifer_404_log (path, first_seen, last_seen) VALUES (?, UTC_TIMESTAMP(), UTC_TIMESTAMP())
                 ON DUPLICATE KEY UPDATE hits = hits + 1, last_seen = UTC_TIMESTAMP()'
            );
        }
        $stmt->bind_param('s', $path);
        $stmt->execute();
        $isNew = $stmt->affected_rows === 1;
        $stmt->close();
        // Keep the newest addresses only, so a scanner cannot fill the database.
        if ($table !== 'redirect' && $isNew) {
            $res = $db->query('SELECT COUNT(*) AS n FROM pfeifer_404_log');
            $extra = (int) ($res->fetch_assoc()['n'] ?? 0) - BRIDGE_404_LIMIT;
            if ($extra > 0) {
                $db->query('DELETE FROM pfeifer_404_log ORDER BY last_seen ASC LIMIT ' . $extra);
            }
        }
        $db->close();
    } catch (Throwable $e) {
        bridge_log($e);
    }
}

function bridge_send_redirect(string $path, string $to): void
{
    $query = (string) ($_SERVER['QUERY_STRING'] ?? '');
    // Cached briefly, so a later change in admin reaches returning visitors.
    header('Cache-Control: max-age=3600');
    header('Location: ' . $to . ($query !== '' ? '?' . $query : ''), true, 301);
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        bridge_record_visit('redirect', $path);
    }
}
