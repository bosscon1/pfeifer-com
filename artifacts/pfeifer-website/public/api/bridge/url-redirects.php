<?php
declare(strict_types=1);
require __DIR__ . '/redirect-lib.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function bridge_redirects_ensure_table(mysqli $db): void
{
    $db->query(
        'CREATE TABLE IF NOT EXISTS pfeifer_url_redirects (
            id INT AUTO_INCREMENT PRIMARY KEY,
            from_path VARCHAR(300) NOT NULL UNIQUE,
            to_path VARCHAR(300) NULL,
            suggested_to VARCHAR(300) NULL,
            status VARCHAR(24) NOT NULL DEFAULT \'detected\',
            source VARCHAR(40) NOT NULL DEFAULT \'compare\',
            note TEXT NOT NULL,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            updated_by VARCHAR(190) NOT NULL DEFAULT \'\',
            INDEX idx_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
}

function bridge_redirects_normalize_path(string $input): string
{
    $raw = trim($input);
    if (preg_match('/^https?:\/\//i', $raw)) {
        $parsed = parse_url($raw, PHP_URL_PATH);
        if (is_string($parsed) && $parsed !== '') {
            $raw = $parsed;
        }
    }
    $raw = explode('?', $raw, 2)[0];
    $raw = explode('#', $raw, 2)[0];
    if ($raw === '' || $raw[0] !== '/') {
        $raw = '/' . $raw;
    }
    $raw = preg_replace('/\/{2,}/', '/', $raw) ?? $raw;
    if ($raw !== '/' && !preg_match('/\.[a-z0-9]{1,8}$/i', $raw) && !str_ends_with($raw, '/')) {
        $raw .= '/';
    }
    return strtolower($raw);
}

function bridge_redirects_is_hidden(string $path): bool
{
    foreach (['/admin', '/login', '/api', '/internal', '/auth'] as $prefix) {
        if ($path === $prefix || str_starts_with($path, $prefix . '/')) {
            return true;
        }
    }
    return false;
}

function bridge_redirects_list_rows(mysqli $db): array
{
    bridge_redirects_ensure_table($db);
    $res = $db->query(
        'SELECT id, from_path, to_path, suggested_to, status, source, note, updated_at
         FROM pfeifer_url_redirects
         ORDER BY
           CASE status
             WHEN \'detected\' THEN 0
             WHEN \'ready\' THEN 1
             WHEN \'published\' THEN 2
             ELSE 3
           END,
           from_path ASC'
    );
    if (!$res) {
        return [];
    }
    $rows = [];
    while ($row = $res->fetch_assoc()) {
        $rows[] = [
            'id' => (int) $row['id'],
            'fromPath' => (string) $row['from_path'],
            'toPath' => $row['to_path'] !== null ? (string) $row['to_path'] : null,
            'suggestedTo' => $row['suggested_to'] !== null ? (string) $row['suggested_to'] : null,
            'status' => (string) $row['status'],
            'source' => (string) $row['source'],
            'note' => (string) $row['note'],
            'updatedAt' => (string) $row['updated_at'],
        ];
    }
    $res->free();
    return $rows;
}

function bridge_redirects_upsert(
    mysqli $db,
    string $fromPath,
    ?string $toPath,
    ?string $suggestedTo,
    string $status,
    string $source,
    string $note,
    string $updatedBy
): void {
    $stmt = $db->prepare(
        'INSERT INTO pfeifer_url_redirects (
            from_path, to_path, suggested_to, status, source, note, updated_at, updated_by
         ) VALUES (?, ?, ?, ?, ?, ?, NOW(), ?)
         ON DUPLICATE KEY UPDATE
            suggested_to = VALUES(suggested_to),
            note = VALUES(note),
            updated_at = NOW(),
            updated_by = VALUES(updated_by),
            status = IF(status IN (\'published\', \'ignored\', \'ready\'), status, VALUES(status)),
            to_path = COALESCE(to_path, VALUES(to_path))'
    );
    if (!$stmt) {
        return;
    }
    $stmt->bind_param('sssssss', $fromPath, $toPath, $suggestedTo, $status, $source, $note, $updatedBy);
    $stmt->execute();
    $stmt->close();
}

function bridge_redirects_safe_path(string $path): bool
{
    return (bool) preg_match('#^/[a-z0-9_./-]*$#', $path) && !str_contains($path, '..');
}

function bridge_redirects_clear_dir(string $dir): void
{
    foreach (is_dir($dir) ? (scandir($dir) ?: []) : [] as $name) {
        if ($name === '.' || $name === '..') {
            continue;
        }
        $path = $dir . '/' . $name;
        is_dir($path) ? bridge_redirects_clear_dir($path) : @unlink($path);
    }
    @rmdir($dir);
}

/**
 * One small file per live redirect under uploads/redirects, which updates never
 * overwrite. .htaccess checks for these before its built-in list.
 */
function bridge_redirects_sync_files(mysqli $db): string
{
    $root = dirname(__DIR__, 2) . '/uploads/redirects';
    bridge_redirects_clear_dir($root);
    $count = 0;
    $failed = 0;
    foreach (bridge_redirects_list_rows($db) as $row) {
        $from = $row['fromPath'];
        $to = (string) $row['toPath'];
        if ($row['status'] !== 'published' || $row['source'] === 'htaccess' || $to === '' || $from === $to
            || $from === '/' || !bridge_redirects_safe_path($from) || !bridge_redirects_safe_path($to)) {
            continue;
        }
        $file = $root . $from . '_to';
        if ((is_dir(dirname($file)) || @mkdir(dirname($file), 0755, true)) && @file_put_contents($file, $to) !== false) {
            $count++;
        } else {
            $failed++;
        }
    }
    return $failed > 0
        ? 'Saved, but the server could not switch on ' . $failed . ' redirect(s).'
        : $count . ' redirect(s) from admin are live.';
}

/** Everything the admin page shows. */
function bridge_redirects_overview(mysqli $db): array
{
    bridge_visits_ensure_tables($db);
    $rows = bridge_redirects_list_rows($db);
    $live = [];
    foreach ($rows as $row) {
        if ($row['status'] === 'published') {
            $live[$row['fromPath']] = true;
        }
    }
    $missing = [];
    $res = $db->query('SELECT path, hits, last_seen FROM pfeifer_404_log ORDER BY last_seen DESC, path ASC');
    while ($row = $res->fetch_assoc()) {
        if (!isset($live[$row['path']])) {
            $missing[] = [
                'path' => (string) $row['path'],
                'hits' => (int) $row['hits'],
                'lastSeen' => str_replace(' ', 'T', (string) $row['last_seen']) . 'Z',
            ];
        }
    }
    $used = [];
    $res = $db->query('SELECT path, hits, last_used FROM pfeifer_redirect_hits');
    while ($row = $res->fetch_assoc()) {
        $used[(string) $row['path']] = [
            'hits' => (int) $row['hits'],
            'lastUsed' => str_replace(' ', 'T', (string) $row['last_used']) . 'Z',
        ];
    }
    return ['ok' => true, 'rows' => $rows, 'notFound' => $missing, 'used' => (object) $used];
}

$user = bridge_require_user();

if ($method === 'GET') {
    $db = null;
    try {
        $db = bridge_db();
        $overview = bridge_redirects_overview($db);
        bridge_redirects_sync_files($db);
        $db->close();
        bridge_json($overview);
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        bridge_json(['ok' => false, 'error' => 'Could not load redirects from MySQL.'], 503);
    }
}

if ($method !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'GET or POST required.'], 405);
}

bridge_require_request_protection();

$raw = file_get_contents('php://input');
$body = is_string($raw) ? json_decode($raw, true) : null;
if (!is_array($body)) {
    bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
}

$action = (string) ($body['action'] ?? '');

$db = null;
try {
    $db = bridge_db();
    bridge_redirects_ensure_table($db);

    if ($action === 'redirect' || $action === 'remove' || $action === 'dismiss') {
        $from = bridge_redirects_normalize_path((string) ($body['from'] ?? ''));
        $note = '';
        if ($action === 'redirect') {
            $to = bridge_redirects_normalize_path((string) ($body['to'] ?? ''));
            if ($from === '/' || bridge_redirects_is_hidden($from) || !bridge_redirects_safe_path($from)
                || !bridge_redirects_safe_path($to) || $from === $to || trim((string) ($body['to'] ?? '')) === '') {
                $db->close();
                bridge_json(['ok' => false, 'error' => 'That address cannot be redirected there.'], 400);
            }
            $stmt = $db->prepare(
                'INSERT INTO pfeifer_url_redirects (from_path, to_path, status, source, note, updated_by)
                 VALUES (?, ?, \'published\', \'manual\', \'Published in admin.\', ?)
                 ON DUPLICATE KEY UPDATE to_path = VALUES(to_path), status = \'published\', source = \'manual\',
                    note = VALUES(note), updated_by = VALUES(updated_by)'
            );
            $stmt->bind_param('sss', $from, $to, $user['email']);
        } elseif ($action === 'remove') {
            $stmt = $db->prepare('DELETE FROM pfeifer_url_redirects WHERE from_path = ?');
            $stmt->bind_param('s', $from);
        } else {
            bridge_visits_ensure_tables($db);
            // The log keeps the address exactly as visited.
            $from = (string) ($body['from'] ?? '');
            $stmt = $db->prepare('DELETE FROM pfeifer_404_log WHERE path = ?');
            $stmt->bind_param('s', $from);
        }
        $stmt->execute();
        $stmt->close();
        if ($action !== 'dismiss') {
            $note = bridge_redirects_sync_files($db);
        }
        $overview = bridge_redirects_overview($db);
        $db->close();
        bridge_json($overview + ['fileNote' => $note]);
    }

    if ($action === 'compare') {
        $seeded = is_array($body['seeded'] ?? null) ? $body['seeded'] : [];
        $candidates = is_array($body['candidates'] ?? null) ? $body['candidates'] : [];

        foreach ($seeded as $seed) {
            if (!is_array($seed)) {
                continue;
            }
            $from = bridge_redirects_normalize_path((string) ($seed['from'] ?? ''));
            $to = bridge_redirects_normalize_path((string) ($seed['to'] ?? ''));
            if ($from === '/' || $from === '' || $to === '') {
                continue;
            }
            bridge_redirects_upsert(
                $db,
                $from,
                $to,
                $to,
                'published',
                'htaccess',
                'Already in the SiteGround 301 file.',
                $user['email']
            );
        }

        $added = 0;
        foreach ($candidates as $item) {
            if (!is_array($item)) {
                continue;
            }
            $from = bridge_redirects_normalize_path((string) ($item['from'] ?? ''));
            $suggested = isset($item['suggestedTo']) && is_string($item['suggestedTo']) && $item['suggestedTo'] !== ''
                ? bridge_redirects_normalize_path($item['suggestedTo'])
                : null;
            if ($from === '/' || bridge_redirects_is_hidden($from)) {
                continue;
            }
            $note = $suggested
                ? 'Suggested ' . $suggested . '. Confirm before publish.'
                : 'No safe match. Pick a live page — do not send this to home unless you mean to.';
            bridge_redirects_upsert(
                $db,
                $from,
                null,
                $suggested,
                'detected',
                'compare',
                $note,
                $user['email']
            );
            $added++;
        }

        $rows = bridge_redirects_list_rows($db);
        $db->close();
        bridge_json([
            'ok' => true,
            'rows' => $rows,
            'note' => 'Compared known WordPress leftovers to this rebuild (' . $added . ' paths checked).',
        ]);
    }

    if ($action === 'add') {
        $from = bridge_redirects_normalize_path((string) ($body['path'] ?? ''));
        if ($from === '/' || bridge_redirects_is_hidden($from)) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'That path is reserved.'], 400);
        }
        $suggested = isset($body['suggestedTo']) && is_string($body['suggestedTo']) && $body['suggestedTo'] !== ''
            ? bridge_redirects_normalize_path($body['suggestedTo'])
            : null;
        bridge_redirects_upsert(
            $db,
            $from,
            null,
            $suggested,
            'detected',
            'manual',
            'Added by hand.',
            $user['email']
        );
        $rows = bridge_redirects_list_rows($db);
        $db->close();
        bridge_json(['ok' => true, 'rows' => $rows]);
    }

    if ($action === 'update') {
        $id = (int) ($body['id'] ?? 0);
        if ($id <= 0) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'Invalid redirect id.'], 400);
        }
        $stmt = $db->prepare('SELECT from_path, to_path, status FROM pfeifer_url_redirects WHERE id = ? LIMIT 1');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $res = $stmt->get_result();
        $current = $res ? $res->fetch_assoc() : null;
        $stmt->close();
        if (!$current) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'Row not found.'], 404);
        }

        $toPath = array_key_exists('toPath', $body)
            ? ($body['toPath'] === null || $body['toPath'] === '' ? null : bridge_redirects_normalize_path((string) $body['toPath']))
            : ($current['to_path'] !== null ? (string) $current['to_path'] : null);

        if ($toPath !== null && $toPath === (string) $current['from_path']) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'A path cannot redirect to itself.'], 400);
        }

        $status = isset($body['status']) && in_array($body['status'], ['detected', 'ignored', 'ready', 'published'], true)
            ? (string) $body['status']
            : (string) $current['status'];
        if ($status === 'published' && $toPath === null) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'Pick a live page before publishing.'], 400);
        }
        if ($toPath !== null && $status === 'detected') {
            $status = 'ready';
        }

        $upd = $db->prepare(
            'UPDATE pfeifer_url_redirects SET to_path = ?, status = ?, updated_at = NOW(), updated_by = ? WHERE id = ?'
        );
        $upd->bind_param('sssi', $toPath, $status, $user['email'], $id);
        $upd->execute();
        $upd->close();

        bridge_redirects_sync_files($db);
        $rows = bridge_redirects_list_rows($db);
        $db->close();
        bridge_json(['ok' => true, 'rows' => $rows]);
    }

    if ($action === 'publish') {
        $upd = $db->prepare(
            'UPDATE pfeifer_url_redirects SET status = \'published\', updated_at = NOW(), updated_by = ? WHERE status = \'ready\' AND to_path IS NOT NULL'
        );
        $upd->bind_param('s', $user['email']);
        $upd->execute();
        $upd->close();

        $fileNote = bridge_redirects_sync_files($db);
        $rows = bridge_redirects_list_rows($db);
        $db->close();
        bridge_json(['ok' => true, 'rows' => $rows, 'fileNote' => $fileNote]);
    }

    if ($action === 'builtin') {
        $from = bridge_redirects_normalize_path((string) ($body['from'] ?? ''));
        $to = is_string($body['to'] ?? null) && $body['to'] !== ''
            ? bridge_redirects_normalize_path($body['to'])
            : null;
        if ($from === '/' || bridge_redirects_is_hidden($from) || !bridge_redirects_safe_path($from) || $from === $to
            || ($to !== null && !bridge_redirects_safe_path($to))) {
            $db->close();
            bridge_json(['ok' => false, 'error' => 'That redirect cannot be changed.'], 400);
        }
        if ($to === null) {
            // Back to the built-in destination.
            $stmt = $db->prepare('DELETE FROM pfeifer_url_redirects WHERE from_path = ?');
            $stmt->bind_param('s', $from);
        } else {
            $stmt = $db->prepare(
                'INSERT INTO pfeifer_url_redirects (from_path, to_path, status, source, note, updated_by)
                 VALUES (?, ?, \'published\', \'edited\', \'Changed in admin.\', ?)
                 ON DUPLICATE KEY UPDATE to_path = VALUES(to_path), status = \'published\', source = \'edited\',
                    note = VALUES(note), updated_by = VALUES(updated_by)'
            );
            $stmt->bind_param('sss', $from, $to, $user['email']);
        }
        $stmt->execute();
        $stmt->close();
        $fileNote = bridge_redirects_sync_files($db);
        $rows = bridge_redirects_list_rows($db);
        $db->close();
        bridge_json(['ok' => true, 'rows' => $rows, 'fileNote' => $fileNote]);
    }

    $db->close();
    bridge_json(['ok' => false, 'error' => 'Unknown action.'], 400);
} catch (Throwable $e) {
    if ($db instanceof mysqli) {
        $db->close();
    }
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}
