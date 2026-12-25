<?php
declare(strict_types=1);

function bridge_config(): array
{
    $path = __DIR__ . '/config.php';
    if (!is_file($path)) {
        $path = __DIR__ . '/config.sample.php';
    }
    $cfg = require $path;
    return is_array($cfg) ? $cfg : [];
}

/**
 * PHP deletes idle sessions after about 24 minutes by default. Keep staff signed
 * in for as long as the cookie lasts, in a private folder so cleanup by other
 * PHP sites on the host cannot remove these sessions early.
 */
function bridge_keep_sessions(int $lifetime): void
{
    ini_set('session.gc_maxlifetime', (string) $lifetime);
    if (ini_get('session.save_handler') !== 'files') {
        return;
    }
    $dir = sys_get_temp_dir() . '/pfeifer-sessions-' . substr(hash('sha256', __DIR__), 0, 16);
    if ((@is_dir($dir) || @mkdir($dir, 0700)) && @is_writable($dir)) {
        session_save_path($dir);
        // Some hosts turn PHP's own cleanup off, which would never empty this folder.
        ini_set('session.gc_probability', '1');
        ini_set('session.gc_divisor', '100');
    }
}

function bridge_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    $lifetime = 60 * 60 * 24;
    bridge_keep_sessions($lifetime);
    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path' => '/',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_name('pfeifer_admin');
    session_start();
}

function bridge_json(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function bridge_staff_email(?string $email): bool
{
    $cfg = bridge_config();
    $domain = strtolower((string) ($cfg['staff_email_domain'] ?? 'pfeiferbuild.com'));
    $email = strtolower(trim((string) $email));
    $at = strrpos($email, '@');
    if ($at === false) {
        return false;
    }
    return substr($email, $at + 1) === $domain;
}

function bridge_user(): ?array
{
    bridge_start_session();
    $email = $_SESSION['staff_email'] ?? null;
    if (!bridge_staff_email(is_string($email) ? $email : null)) {
        return null;
    }
    return [
        'email' => strtolower((string) $email),
        'name' => (string) ($_SESSION['staff_name'] ?? ''),
    ];
}

function bridge_require_user(): array
{
    $user = bridge_user();
    if (!$user) {
        bridge_json(['ok' => false, 'error' => 'Sign in required.'], 401);
    }
    return $user;
}

function bridge_csrf_token(): string
{
    bridge_start_session();
    $token = $_SESSION['bridge_csrf'] ?? null;
    if (!is_string($token) || strlen($token) < 32) {
        $token = bin2hex(random_bytes(32));
        $_SESSION['bridge_csrf'] = $token;
    }
    return $token;
}

/**
 * Protect state-changing bridge requests against cross-site form and fetch
 * requests. The token is scoped to the existing staff session, while the
 * origin check also covers clients that do not send a custom header.
 */
function bridge_require_request_protection(): void
{
    $host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    $referer = (string) ($_SERVER['HTTP_REFERER'] ?? '');
    $source = $origin !== '' ? $origin : $referer;
    $sourceHost = $source !== '' ? strtolower((string) (parse_url($source, PHP_URL_HOST) ?? '')) : '';
    if ($host === '' || $sourceHost === '' || !hash_equals($host, $sourceHost)) {
        bridge_json(['ok' => false, 'error' => 'Request protection check failed.'], 403);
    }
    $provided = (string) ($_SERVER['HTTP_X_PFEIFER_CSRF'] ?? '');
    $expected = bridge_csrf_token();
    if ($provided === '' || !hash_equals($expected, $provided)) {
        bridge_json(['ok' => false, 'error' => 'Request protection check failed.'], 403);
    }
}

function bridge_log(Throwable $error): void
{
    error_log('[pfeifer bridge] ' . get_class($error) . ': ' . $error->getMessage());
}

function bridge_media_root(): string
{
    $cfg = bridge_config();
    $configured = trim((string) ($cfg['media_root'] ?? ''));
    // uploads/ is intentionally outside the Git-managed images/ and videos/
    // seed trees. A server may override this with an absolute persistent path.
    $root = $configured !== '' ? $configured : dirname(__DIR__, 2) . '/uploads';
    if (!str_starts_with($root, '/')) {
        $root = dirname(__DIR__, 2) . '/' . ltrim($root, '/');
    }
    return rtrim($root, '/\\');
}

function bridge_media_url(string $relative): string
{
    $cfg = bridge_config();
    $prefix = trim((string) ($cfg['media_url_prefix'] ?? '/uploads'), '/');
    return '/' . ($prefix !== '' ? $prefix . '/' : '') . ltrim(str_replace('\\', '/', $relative), '/');
}

function bridge_safe_part(string $value, string $fallback = 'photo'): string
{
    $value = strtolower(trim($value));
    $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
    $value = trim($value, '-');
    return substr($value !== '' ? $value : $fallback, 0, 48);
}

function bridge_media_name(string $category, string $city, string $what, string $extension): string
{
    $label = bridge_safe_part($what);
    $cityPart = bridge_safe_part($city, '');
    $prefix = $cityPart !== '' ? 'pfeifer-' . $cityPart . '-' . $label : 'pfeifer-' . $label;
    return $prefix . '-' . bin2hex(random_bytes(10)) . '.' . $extension;
}

function bridge_seo_media_name(string $galleryDir, string $stemBase, string $extension = 'webp'): string
{
    $safeBase = strtolower(preg_replace('/[^a-z0-9]+/i', '-', trim($stemBase)) ?? 'pfeifer-project');
    $safeBase = trim($safeBase, '-');
    if ($safeBase === '') {
        $safeBase = 'pfeifer-project';
    }
    $safeBase = substr($safeBase, 0, 72);
    $safeBase = rtrim($safeBase, '-');
    $max = 0;
    if (is_dir($galleryDir)) {
        $prefix = $safeBase . '-';
        foreach (scandir($galleryDir) ?: [] as $existing) {
            if (!str_starts_with($existing, $prefix) || str_contains($existing, '-thumb.')) {
                continue;
            }
            if (preg_match('/-(\d+)\.(?:jpe?g|webp)$/i', $existing, $m)) {
                $max = max($max, (int) $m[1]);
            }
        }
    }
    $seq = str_pad((string) ($max + 1), 2, '0', STR_PAD_LEFT);
    return $safeBase . '-' . $seq . '.' . $extension;
}

function bridge_ensure_gallery_meta_table(mysqli $db): void
{
    $db->query(
        'CREATE TABLE IF NOT EXISTS pfeifer_gallery_photo_meta (
            category VARCHAR(64) NOT NULL,
            file_name VARCHAR(180) NOT NULL,
            alt_text VARCHAR(255) NOT NULL DEFAULT \'\',
            city VARCHAR(80) NOT NULL DEFAULT \'\',
            style_label VARCHAR(80) NOT NULL DEFAULT \'\',
            feature_text VARCHAR(120) NOT NULL DEFAULT \'\',
            width INT NULL,
            height INT NULL,
            taken_at VARCHAR(40) NOT NULL DEFAULT \'\',
            watermarked TINYINT(1) NOT NULL DEFAULT 0,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (category, file_name)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    try {
        $check = $db->query("SHOW COLUMNS FROM pfeifer_gallery_photo_meta LIKE 'watermarked'");
        if ($check && $check->num_rows === 0) {
            $db->query('ALTER TABLE pfeifer_gallery_photo_meta ADD COLUMN watermarked TINYINT(1) NOT NULL DEFAULT 0');
        }
        if ($check) {
            $check->free();
        }
    } catch (Throwable $e) {
        // ignore if already present
    }
}

function bridge_read_gallery_meta(?mysqli $db, string $category): array
{
    if (!($db instanceof mysqli)) {
        return [];
    }
    bridge_ensure_gallery_meta_table($db);
    $stmt = $db->prepare(
        'SELECT file_name, alt_text, city, style_label, feature_text, width, height, taken_at, watermarked
         FROM pfeifer_gallery_photo_meta WHERE category = ?'
    );
    if (!$stmt) {
        return [];
    }
    $stmt->bind_param('s', $category);
    $stmt->execute();
    $res = $stmt->get_result();
    $out = [];
    while ($row = $res->fetch_assoc()) {
        $entry = [];
        if ($row['alt_text'] !== '') $entry['alt'] = (string) $row['alt_text'];
        if ($row['city'] !== '') $entry['city'] = (string) $row['city'];
        if ($row['style_label'] !== '') $entry['style'] = (string) $row['style_label'];
        if ($row['feature_text'] !== '') $entry['feature'] = (string) $row['feature_text'];
        if ($row['width'] !== null) $entry['width'] = (int) $row['width'];
        if ($row['height'] !== null) $entry['height'] = (int) $row['height'];
        if ($row['taken_at'] !== '') $entry['takenAt'] = (string) $row['taken_at'];
        if (!empty($row['watermarked'])) $entry['watermarked'] = true;
        $out[(string) $row['file_name']] = $entry;
    }
    $stmt->close();
    return $out;
}

function bridge_save_gallery_photo_meta(mysqli $db, string $category, string $fileName, array $meta): void
{
    bridge_ensure_gallery_meta_table($db);
    $alt = substr(trim((string) ($meta['alt'] ?? '')), 0, 255);
    $city = substr(trim((string) ($meta['city'] ?? '')), 0, 80);
    $style = substr(trim((string) ($meta['style'] ?? '')), 0, 80);
    $feature = substr(trim((string) ($meta['feature'] ?? '')), 0, 120);
    $width = isset($meta['width']) && (int) $meta['width'] > 0 ? (int) $meta['width'] : null;
    $height = isset($meta['height']) && (int) $meta['height'] > 0 ? (int) $meta['height'] : null;
    $takenAt = substr(trim((string) ($meta['takenAt'] ?? '')), 0, 40);
    $watermarked = !empty($meta['watermarked']) ? 1 : 0;
    $stmt = $db->prepare(
        'INSERT INTO pfeifer_gallery_photo_meta (category, file_name, alt_text, city, style_label, feature_text, width, height, taken_at, watermarked)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            alt_text = VALUES(alt_text),
            city = VALUES(city),
            style_label = VALUES(style_label),
            feature_text = VALUES(feature_text),
            width = VALUES(width),
            height = VALUES(height),
            taken_at = VALUES(taken_at),
            watermarked = VALUES(watermarked)'
    );
    if (!$stmt) {
        return;
    }
    $stmt->bind_param('ssssssiisi', $category, $fileName, $alt, $city, $style, $feature, $width, $height, $takenAt, $watermarked);
    $stmt->execute();
    $stmt->close();
}

function bridge_delete_gallery_photo_meta(mysqli $db, string $category, string $fileName): void
{
    bridge_ensure_gallery_meta_table($db);
    $stmt = $db->prepare('DELETE FROM pfeifer_gallery_photo_meta WHERE category = ? AND file_name = ?');
    if (!$stmt) {
        return;
    }
    $stmt->bind_param('ss', $category, $fileName);
    $stmt->execute();
    $stmt->close();
}

function bridge_media_path(string $category, string $name): string
{
    if (bridge_category($category) === null || $name === '' || basename($name) !== $name || str_starts_with($name, '.')) {
        throw new InvalidArgumentException('Invalid media path.');
    }
    return bridge_media_root() . '/galleries/' . $category . '/' . $name;
}

function bridge_video_path(string $category, string $name): string
{
    if (bridge_category($category) === null || $name === '' || basename($name) !== $name || str_starts_with($name, '.')) {
        throw new InvalidArgumentException('Invalid video path.');
    }
    return bridge_media_root() . '/videos/' . $category . '/' . $name;
}

function bridge_ensure_media_dirs(string $category): array
{
    $gallery = bridge_media_root() . '/galleries/' . $category;
    $video = bridge_media_root() . '/videos/' . $category;
    if (!is_dir($gallery) && !mkdir($gallery, 0750, true) && !is_dir($gallery)) {
        throw new RuntimeException('Could not create media storage.');
    }
    if (!is_dir($video) && !mkdir($video, 0750, true) && !is_dir($video)) {
        throw new RuntimeException('Could not create media storage.');
    }
    return [$gallery, $video];
}

function bridge_atomic_move(string $source, string $destination): void
{
    if (!rename($source, $destination)) {
        throw new RuntimeException('Could not store media.');
    }
}

/**
 * Return durable uploads only. Git-managed seed assets are deliberately not
 * scanned or written by these APIs.
 *
 * @return list<array{name:string,url:string,bytes:int,kind:string}>
 */
function bridge_media_files(string $category): array
{
    $files = [];
    $roots = [
        [
            'dir' => bridge_media_root() . '/galleries/' . $category,
            'url' => 'galleries/' . $category,
        ],
        // Read-only compatibility with seed trees copied to SiteGround. The
        // upload API never writes to either of these locations.
        [
            'dir' => dirname(__DIR__, 2) . '/images/galleries/' . $category,
            'url' => 'images/galleries/' . $category,
        ],
        [
            'dir' => dirname(__DIR__, 2) . '/images/' . $category,
            'url' => 'images/' . $category,
        ],
    ];
    $seen = [];
    foreach ($roots as $root) {
        $dir = $root['dir'];
        if (!is_dir($dir)) continue;
        foreach (scandir($dir) ?: [] as $name) {
            if (
                $name === '.' ||
                $name === '..' ||
                str_ends_with(strtolower($name), '-thumb.jpg') ||
                str_ends_with(strtolower($name), '-thumb.webp') ||
                !preg_match('/\.(?:jpg|webp)$/i', $name)
            ) {
                continue;
            }
            $path = $dir . '/' . $name;
            if (!is_file($path) || isset($seen[$name])) continue;
            $seen[$name] = true;
            $thumb = preg_match('/\.webp$/i', $name)
                ? preg_replace('/\.webp$/i', '-thumb.webp', $name)
                : preg_replace('/\.jpg$/i', '-thumb.jpg', $name);
            $thumbPath = $dir . '/' . $thumb;
            $files[] = [
                'name' => $name,
                'url' => str_starts_with($root['url'], 'galleries/')
                    ? bridge_media_url($root['url'] . '/' . $name)
                    : '/' . $root['url'] . '/' . $name,
                'bytes' => (int) filesize($path),
                'kind' => 'large',
                'modified' => gmdate('Y-m-d\\TH:i:s', (int) filemtime($path)),
            ];
            if (is_file($thumbPath)) {
                $files[] = [
                    'name' => $thumb,
                    'url' => str_starts_with($root['url'], 'galleries/')
                        ? bridge_media_url($root['url'] . '/' . $thumb)
                        : '/' . $root['url'] . '/' . $thumb,
                    'bytes' => (int) filesize($thumbPath),
                    'kind' => 'thumb',
                ];
            }
        }
    }
    usort($files, static fn(array $a, array $b): int => strcmp($a['name'], $b['name']));
    return $files;
}

function bridge_settings_for_category(mysqli $db, string $category): array
{
    $stmt = $db->prepare('select category, featured, sort_order, overlay, video, video_none from gallery_settings where category = ?');
    if (!$stmt) return [];
    $stmt->bind_param('s', $category);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!is_array($row)) return [];
    $order = json_decode((string) ($row['sort_order'] ?? '[]'), true);
    return [
        'featured' => is_string($row['featured'] ?? null) ? $row['featured'] : null,
        'order' => is_array($order) ? array_values(array_filter($order, 'is_string')) : [],
        'overlay' => max(0, min(80, (int) ($row['overlay'] ?? 55))),
        'video' => ((int) ($row['video_none'] ?? 0) === 1) ? null : (($row['video'] ?? null) ?: null),
    ];
}

/**
 * Newest first by the date each photo was taken. Photos carrying no date follow,
 * latest upload first.
 *
 * @return array<string,string> large file name => date taken or '', already ordered
 */
function bridge_newest_first(array $files, array $meta): array
{
    $dates = [];
    $uploaded = [];
    foreach ($files as $file) {
        if ($file['kind'] !== 'large') continue;
        $dates[$file['name']] = $meta[$file['name']]['takenAt'] ?? '';
        $uploaded[$file['name']] = $file['modified'];
    }
    uksort($dates, static fn($a, $b): int => [$dates[$b], $uploaded[$b], (string) $b] <=> [$dates[$a], $uploaded[$a], (string) $a]);
    return $dates;
}

function bridge_media_folder(mysqli $db, string $category): array
{
    $files = bridge_media_files($category);
    $settings = bridge_settings_for_category($db, $category);
    $dates = bridge_newest_first($files, bridge_read_gallery_meta($db, $category));
    $order = array_map('strval', array_keys($dates));
    $featured = in_array($settings['featured'] ?? null, $order, true) ? $settings['featured'] : ($order[0] ?? null);
    $videoName = $settings['video'] ?? null;
    $videoUrl = null;
    if (is_string($videoName) && $videoName !== '') {
        $uploaded = bridge_video_path($category, $videoName);
        if (is_file($uploaded)) {
            $videoUrl = bridge_media_url('videos/' . $category . '/' . $videoName);
        } else {
            // Existing seed videos remain readable, but can never be deleted
            // through the durable upload API.
            $legacy = dirname(__DIR__, 2) . '/videos/' . basename($videoName);
            if (is_file($legacy)) $videoUrl = '/videos/' . basename($videoName);
        }
    }
    return [
        'category' => $category,
        'count' => count($order),
        'files' => $files,
        'featured' => $featured,
        'order' => $order,
        'dates' => $dates,
        'overlay' => (int) ($settings['overlay'] ?? 55),
        'videoName' => $videoUrl !== null ? $videoName : null,
        'videoUrl' => $videoUrl,
        'publicPath' => bridge_media_url('galleries/' . $category),
    ];
}

function bridge_cache_path(string $name): string
{
    $safe = preg_replace('/[^a-z0-9_-]+/i', '', $name) ?? 'cache';
    return bridge_media_root() . '/cache/' . $safe . '.json';
}

function bridge_cache_read(string $name): ?array
{
    $path = bridge_cache_path($name);
    if (!is_file($path) || !is_readable($path)) {
        return null;
    }
    $raw = @file_get_contents($path);
    if (!is_string($raw) || $raw === '') {
        return null;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : null;
}

function bridge_cache_write(string $name, array $data): void
{
    $path = bridge_cache_path($name);
    $dir = dirname($path);
    if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
        return;
    }
    $payload = json_encode($data, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return;
    }
    $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $payload, LOCK_EX) !== false) {
        @rename($tmp, $path);
    } else {
        @unlink($tmp);
    }
}

function bridge_db(): mysqli
{
    $cfg = bridge_config();
    $host = (string) ($cfg['mysql_host'] ?? 'localhost');
    $user = (string) ($cfg['mysql_user'] ?? '');
    $pass = (string) ($cfg['mysql_password'] ?? '');
    $database = (string) ($cfg['mysql_database'] ?? '');
    $port = (int) ($cfg['mysql_port'] ?? 3306);

    $maxAttempts = 3;
    $lastError = null;
    $db = null;

    for ($attempt = 1; $attempt <= $maxAttempts; $attempt++) {
        $candidate = mysqli_init();
        if (!$candidate) {
            $err = new RuntimeException('Could not start MySQL.');
            bridge_log($err);
            throw $err;
        }
        try {
            $ok = @$candidate->real_connect($host, $user, $pass, $database, $port);
            if ($ok) {
                $db = $candidate;
                break;
            }
            $code = (int) $candidate->connect_errno;
            $msg = (string) ($candidate->connect_error ?: 'Could not reach MySQL.');
            $lastError = new RuntimeException($msg, $code);
        } catch (Throwable $e) {
            $code = (int) $e->getCode();
            $msg = $e->getMessage();
            $lastError = $e;
        }

        $isConnLimit = in_array($code, [1040, 1203], true)
            || stripos($msg, 'too many connections') !== false
            || stripos($msg, 'max_user_connections') !== false;

        if ($isConnLimit && $attempt < $maxAttempts) {
            usleep($attempt * 200000);
            continue;
        }
        break;
    }

    if (!($db instanceof mysqli)) {
        $err = $lastError ?? new RuntimeException('Could not reach MySQL.');
        bridge_log($err);
        throw $err;
    }

    $db->set_charset('utf8mb4');
    $db->query(
        'create table if not exists gallery_settings (
            category varchar(64) not null primary key,
            featured varchar(180) null,
            sort_order json null,
            overlay tinyint not null default 55,
            video varchar(180) null,
            video_none tinyint not null default 0,
            updated_at timestamp not null default current_timestamp on update current_timestamp
        )',
    );
    return $db;
}

/** @var list<string> */
const BRIDGE_CATEGORIES = [
    'decks',
    'kitchens',
    'bathrooms',
    'garages',
    'additions',
    'basements',
    'commercial',
    'full-home-remodels',
    'porches',
    'poolhouses',
    'outdoor-spaces',
    'fireplaces',
    'hd-renderings',
];

function bridge_category(string $value): ?string
{
    return in_array($value, BRIDGE_CATEGORIES, true) ? $value : null;
}

const BRIDGE_DEFAULT_PHOTOS_PER_PAGE = 12;
const BRIDGE_GLOBAL_SETTINGS_KEY = '__global__';
const BRIDGE_PAGE_HEROES_KEY = '__page_heroes__';
const BRIDGE_INLINE_PHOTOS_KEY = '__inline_photos__';
const BRIDGE_SITE_CONTACT_KEY = '__site_contact__';
const BRIDGE_TURNSTILE_KEY = '__turnstile__';
const BRIDGE_ANALYTICS_KEY = '__analytics__';

function bridge_normalize_page_path(string $path): ?string
{
    $clean = trim(explode('?', explode('#', $path, 2)[0], 2)[0]);
    if ($clean === '' || !str_starts_with($clean, '/') || str_contains($clean, '..')) {
        return null;
    }
    $clean = preg_replace('#/+#', '/', $clean) ?? $clean;
    if ($clean !== '/' && !str_ends_with($clean, '/')) {
        $clean .= '/';
    }
    if (strlen($clean) > 160 || !preg_match('#^/[a-zA-Z0-9/_-]*$#', $clean)) {
        return null;
    }
    return $clean;
}

/** @return array<string, array{url: string, overlay?: int}> */
function bridge_read_page_heroes(?mysqli $db): array
{
    if (!($db instanceof mysqli)) {
        return [];
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return [];
    }
    $key = BRIDGE_PAGE_HEROES_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return [];
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    return is_array($decoded) ? $decoded : [];
}

/** @param array<string, array{url: string, overlay?: int}> $heroes */
function bridge_write_page_heroes(mysqli $db, array $heroes): bool
{
    $payload = json_encode($heroes, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_PAGE_HEROES_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    if ($ok) {
        bridge_cache_write('page-heroes', $heroes);
    }
    return (bool) $ok;
}

function bridge_clamp_photos_per_page(mixed $value): int
{
    if (!is_numeric($value)) {
        return BRIDGE_DEFAULT_PHOTOS_PER_PAGE;
    }
    return max(3, min(60, (int) round((float) $value)));
}

function bridge_read_photos_per_page(?mysqli $db): int
{
    if (!($db instanceof mysqli)) {
        return BRIDGE_DEFAULT_PHOTOS_PER_PAGE;
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return BRIDGE_DEFAULT_PHOTOS_PER_PAGE;
    }
    $key = BRIDGE_GLOBAL_SETTINGS_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return BRIDGE_DEFAULT_PHOTOS_PER_PAGE;
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    if (is_array($decoded) && array_key_exists('photosPerPage', $decoded)) {
        return bridge_clamp_photos_per_page($decoded['photosPerPage']);
    }
    return BRIDGE_DEFAULT_PHOTOS_PER_PAGE;
}

function bridge_write_photos_per_page(mysqli $db, int $count): bool
{
    $clamped = bridge_clamp_photos_per_page($count);
    $payload = json_encode(['photosPerPage' => $clamped], JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_GLOBAL_SETTINGS_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    return (bool) $ok;
}

function bridge_normalize_slot_id(string $slotId): ?string
{
    $trimmed = strtolower(trim($slotId));
    if (!preg_match('/^[a-z0-9][a-z0-9-]{1,63}$/', $trimmed)) {
        return null;
    }
    return $trimmed;
}

function bridge_is_safe_inline_src(string $src): bool
{
    if (!str_starts_with($src, '/images/') && !str_starts_with($src, '/uploads/')) {
        return false;
    }
    if (str_contains($src, '..') || str_contains($src, '\\') || str_contains($src, '?') || str_contains($src, '#')) {
        return false;
    }
    return (bool) preg_match('/\.(jpe?g|png|webp)$/i', $src);
}

/** @return array<string, array{src: string, alt?: string, updatedAt: string}> */
function bridge_read_inline_photos(?mysqli $db): array
{
    if (!($db instanceof mysqli)) {
        return [];
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return [];
    }
    $key = BRIDGE_INLINE_PHOTOS_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return [];
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    if (!is_array($decoded)) {
        return [];
    }
    $out = [];
    foreach ($decoded as $slotId => $entry) {
        $normSlot = is_string($slotId) ? bridge_normalize_slot_id($slotId) : null;
        if (!$normSlot || !is_array($entry) || empty($entry['src']) || !is_string($entry['src'])) {
            continue;
        }
        if (!bridge_is_safe_inline_src($entry['src'])) {
            continue;
        }
        $clean = [
            'src' => $entry['src'],
            'updatedAt' => is_string($entry['updatedAt'] ?? null) ? $entry['updatedAt'] : date('c'),
        ];
        if (isset($entry['alt']) && is_string($entry['alt']) && trim($entry['alt']) !== '') {
            $clean['alt'] = trim($entry['alt']);
        }
        if (isset($entry['focusX']) && is_numeric($entry['focusX'])) {
            $clean['focusX'] = max(0, min(100, (int) round((float) $entry['focusX'])));
        }
        if (isset($entry['focusY']) && is_numeric($entry['focusY'])) {
            $clean['focusY'] = max(0, min(100, (int) round((float) $entry['focusY'])));
        }
        if (!empty($entry['ai'])) {
            $clean['ai'] = true;
        }
        $out[$normSlot] = $clean;
    }
    return $out;
}

/** @param array<string, array{src: string, alt?: string, updatedAt: string}> $manifest */
function bridge_write_inline_photos(mysqli $db, array $manifest): bool
{
    $payload = json_encode($manifest, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_INLINE_PHOTOS_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    if ($ok) {
        bridge_cache_write('inline-photos', $manifest);
    }
    return (bool) $ok;
}

/** @return list<string> */
function bridge_parse_cc_emails(string $raw): array
{
    $clean = str_replace(["\r", "\n"], ' ', $raw);
    $parts = preg_split('/[,;]+/', $clean) ?: [];
    $seen = [];
    $out = [];
    foreach ($parts as $part) {
        $addr = trim($part);
        if ($addr === '') {
            continue;
        }
        if (!filter_var($addr, FILTER_VALIDATE_EMAIL)) {
            continue;
        }
        $key = strtolower($addr);
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;
        $out[] = substr($addr, 0, 160);
    }
    return $out;
}

/** @return array{phone:string,email:string,ccEmails:string,addressLine:string,cityLine:string,hours:string,serviceArea:string,watermarkText:string,watermarkSize:int,watermarkOpacity:int,updatedAt:?string,updatedBy:?string} */
function bridge_default_site_contact(): array
{
    return [
        'phone' => '770-487-1380',
        'email' => 'office@pfeiferbuild.com',
        'ccEmails' => '',
        'addressLine' => '1415 Senoia Road, Suite B',
        'cityLine' => 'Tyrone, GA 30290',
        'hours' => 'Office 9am–4pm weekdays. Project managers by phone or text as needed.',
        'serviceArea' => 'Fayette and Coweta Counties — Peachtree City, Tyrone, Fayetteville, Brooks, Newnan, and Senoia',
        'watermarkText' => '',
        'watermarkSize' => 24,
        'watermarkOpacity' => 25,
        'updatedAt' => null,
        'updatedBy' => null,
    ];
}

/** @return array{phone:string,email:string,ccEmails:string,addressLine:string,cityLine:string,hours:string,serviceArea:string,watermarkText:string,watermarkSize:int,watermarkOpacity:int,updatedAt:?string,updatedBy:?string} */
function bridge_normalize_site_contact(array $raw): array
{
    $defaults = bridge_default_site_contact();
    $email = is_string($raw['email'] ?? null) ? trim($raw['email']) : '';
    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $email = $defaults['email'];
    }
    $ccRaw = is_string($raw['ccEmails'] ?? null) ? $raw['ccEmails'] : '';
    $ccList = bridge_parse_cc_emails($ccRaw);
    $wmText = is_string($raw['watermarkText'] ?? null) ? substr(trim($raw['watermarkText']), 0, 80) : '';
    $wmSize = isset($raw['watermarkSize']) && is_numeric($raw['watermarkSize'])
        ? max(12, min(64, (int) round((float) $raw['watermarkSize'])))
        : $defaults['watermarkSize'];
    $wmOpacity = isset($raw['watermarkOpacity']) && is_numeric($raw['watermarkOpacity'])
        ? max(5, min(80, (int) round((float) $raw['watermarkOpacity'])))
        : $defaults['watermarkOpacity'];
    return [
        'phone' => is_string($raw['phone'] ?? null) && trim($raw['phone']) !== '' ? substr(trim($raw['phone']), 0, 40) : $defaults['phone'],
        'email' => substr($email, 0, 160),
        'ccEmails' => substr(implode(', ', $ccList), 0, 400),
        'addressLine' => is_string($raw['addressLine'] ?? null) && trim($raw['addressLine']) !== '' ? substr(trim($raw['addressLine']), 0, 120) : $defaults['addressLine'],
        'cityLine' => is_string($raw['cityLine'] ?? null) && trim($raw['cityLine']) !== '' ? substr(trim($raw['cityLine']), 0, 120) : $defaults['cityLine'],
        'hours' => is_string($raw['hours'] ?? null) && trim($raw['hours']) !== '' ? substr(trim($raw['hours']), 0, 200) : $defaults['hours'],
        'serviceArea' => is_string($raw['serviceArea'] ?? null) && trim($raw['serviceArea']) !== '' ? substr(trim($raw['serviceArea']), 0, 300) : $defaults['serviceArea'],
        'watermarkText' => $wmText,
        'watermarkSize' => $wmSize,
        'watermarkOpacity' => $wmOpacity,
        'updatedAt' => is_string($raw['updatedAt'] ?? null) && trim($raw['updatedAt']) !== '' ? trim($raw['updatedAt']) : null,
        'updatedBy' => is_string($raw['updatedBy'] ?? null) && trim($raw['updatedBy']) !== '' ? trim($raw['updatedBy']) : null,
    ];
}

/** @return array{phone:string,email:string,addressLine:string,cityLine:string,hours:string,serviceArea:string,updatedAt:?string,updatedBy:?string} */
function bridge_read_site_contact(?mysqli $db): array
{
    if (!($db instanceof mysqli)) {
        $cached = bridge_cache_read('site-contact');
        return bridge_normalize_site_contact($cached ?? []);
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return bridge_default_site_contact();
    }
    $key = BRIDGE_SITE_CONTACT_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return bridge_default_site_contact();
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    return bridge_normalize_site_contact(is_array($decoded) ? $decoded : []);
}

function bridge_write_site_contact(mysqli $db, array $contact): bool
{
    $normalized = bridge_normalize_site_contact($contact);
    $payload = json_encode($normalized, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_SITE_CONTACT_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    if ($ok) {
        bridge_cache_write('site-contact', $normalized);
    }
    return (bool) $ok;
}

function bridge_active_admin_email(): string
{
    return bridge_active_site_contact()['email'];
}

/** @return list<string> */
function bridge_active_cc_emails(): array
{
    return bridge_parse_cc_emails(bridge_active_site_contact()['ccEmails']);
}

/** @return array{phone:string,email:string,ccEmails:string,addressLine:string,cityLine:string,hours:string,serviceArea:string,updatedAt:?string,updatedBy:?string} */
function bridge_active_site_contact(): array
{
    $cached = bridge_cache_read('site-contact');
    if ($cached !== null) {
        return bridge_normalize_site_contact($cached);
    }
    $db = null;
    try {
        $db = bridge_db();
        $contact = bridge_read_site_contact($db);
        $db->close();
        bridge_cache_write('site-contact', $contact);
        return $contact;
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        return bridge_default_site_contact();
    }
}

/** @return array{enabled:bool,siteKey:string,secretKey:string,updatedAt:?string,updatedBy:?string} */
function bridge_default_turnstile(): array
{
    $envSite = defined('TURNSTILE_SITE_KEY') ? trim((string) TURNSTILE_SITE_KEY) : '';
    $envSecret = defined('TURNSTILE_SECRET_KEY') ? trim((string) TURNSTILE_SECRET_KEY) : '';
    return [
        'enabled' => $envSite !== '' && $envSecret !== '',
        'siteKey' => $envSite,
        'secretKey' => $envSecret,
        'updatedAt' => null,
        'updatedBy' => null,
    ];
}

function bridge_mask_secret(string $secret): string
{
    $len = strlen($secret);
    if ($len === 0) {
        return '';
    }
    if ($len <= 6) {
        return str_repeat('•', $len);
    }
    return str_repeat('•', min(12, $len - 4)) . substr($secret, -4);
}

/** @return array{enabled:bool,siteKey:string,hasSecret:bool,secretMask:string,updatedAt:?string,updatedBy:?string} */
function bridge_turnstile_admin_view(array $cfg): array
{
    $secret = is_string($cfg['secretKey'] ?? null) ? trim($cfg['secretKey']) : '';
    return [
        'enabled' => (bool) ($cfg['enabled'] ?? false),
        'siteKey' => is_string($cfg['siteKey'] ?? null) ? trim($cfg['siteKey']) : '',
        'hasSecret' => $secret !== '',
        'secretMask' => bridge_mask_secret($secret),
        'updatedAt' => is_string($cfg['updatedAt'] ?? null) && trim($cfg['updatedAt']) !== '' ? trim($cfg['updatedAt']) : null,
        'updatedBy' => is_string($cfg['updatedBy'] ?? null) && trim($cfg['updatedBy']) !== '' ? trim($cfg['updatedBy']) : null,
    ];
}

/** @return array{enabled:bool,siteKey:string} */
function bridge_turnstile_public_view(array $cfg): array
{
    $siteKey = is_string($cfg['siteKey'] ?? null) ? trim($cfg['siteKey']) : '';
    $hasSecret = isset($cfg['hasSecret'])
        ? (bool) $cfg['hasSecret']
        : (is_string($cfg['secretKey'] ?? null) && trim($cfg['secretKey']) !== '');
    return [
        'enabled' => (bool) ($cfg['enabled'] ?? false) && $siteKey !== '' && $hasSecret,
        'siteKey' => $siteKey,
    ];
}

/** @return array{enabled:bool,siteKey:string,secretKey:string,updatedAt:?string,updatedBy:?string} */
function bridge_read_turnstile(?mysqli $db): array
{
    $defaults = bridge_default_turnstile();
    if (!($db instanceof mysqli)) {
        return $defaults;
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return $defaults;
    }
    $key = BRIDGE_TURNSTILE_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return $defaults;
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    if (!is_array($decoded)) {
        return $defaults;
    }
    $siteKey = is_string($decoded['siteKey'] ?? null) ? trim($decoded['siteKey']) : $defaults['siteKey'];
    $secretKey = is_string($decoded['secretKey'] ?? null) ? trim($decoded['secretKey']) : $defaults['secretKey'];
    return [
        'enabled' => array_key_exists('enabled', $decoded) ? (bool) $decoded['enabled'] : ($siteKey !== '' && $secretKey !== ''),
        'siteKey' => substr($siteKey, 0, 200),
        'secretKey' => substr($secretKey, 0, 200),
        'updatedAt' => is_string($decoded['updatedAt'] ?? null) && trim($decoded['updatedAt']) !== '' ? trim($decoded['updatedAt']) : null,
        'updatedBy' => is_string($decoded['updatedBy'] ?? null) && trim($decoded['updatedBy']) !== '' ? trim($decoded['updatedBy']) : null,
    ];
}

function bridge_write_turnstile(mysqli $db, array $cfg): bool
{
    $normalized = [
        'enabled' => (bool) ($cfg['enabled'] ?? false),
        'siteKey' => substr(trim((string) ($cfg['siteKey'] ?? '')), 0, 200),
        'secretKey' => substr(trim((string) ($cfg['secretKey'] ?? '')), 0, 200),
        'updatedAt' => is_string($cfg['updatedAt'] ?? null) ? trim($cfg['updatedAt']) : date('c'),
        'updatedBy' => is_string($cfg['updatedBy'] ?? null) ? trim($cfg['updatedBy']) : null,
    ];
    $payload = json_encode($normalized, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_TURNSTILE_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    if ($ok) {
        // Cache ONLY public siteKey/enabled — never write secretKey to web-readable disk cache.
        bridge_cache_write('turnstile-public', bridge_turnstile_public_view($normalized));
    }
    return (bool) $ok;
}

/** @return array{enabled:bool,siteKey:string,secretKey:string,updatedAt:?string,updatedBy:?string} */
function bridge_active_turnstile_server(): array
{
    $db = null;
    try {
        $db = bridge_db();
        $cfg = bridge_read_turnstile($db);
        $db->close();
        return $cfg;
    } catch (Throwable $e) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($e);
        return bridge_default_turnstile();
    }
}

/**
 * Verifies a Cloudflare Turnstile response token against Cloudflare's siteverify API.
 * @return array{ok:bool,hostname:?string,challengeTs:?string,errorCodes:list<string>,error:?string}
 */
function bridge_verify_turnstile_token(string $secretKey, string $token, ?string $remoteIp = null): array
{
    $secret = trim($secretKey);
    $response = trim($token);
    if ($secret === '') {
        return [
            'ok' => false,
            'hostname' => null,
            'challengeTs' => null,
            'errorCodes' => ['missing-input-secret'],
            'error' => 'Turnstile secret key is not configured.',
        ];
    }
    if ($response === '') {
        return [
            'ok' => false,
            'hostname' => null,
            'challengeTs' => null,
            'errorCodes' => ['missing-input-response'],
            'error' => 'Missing Turnstile verification token.',
        ];
    }

    $fields = [
        'secret' => $secret,
        'response' => $response,
    ];
    if ($remoteIp !== null && trim($remoteIp) !== '') {
        $fields['remoteip'] = trim($remoteIp);
    }
    $encoded = http_build_query($fields);
    $url = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
    $raw = false;
    $transportErr = null;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        if ($ch !== false) {
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_POSTFIELDS => $encoded,
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => 10,
                CURLOPT_CONNECTTIMEOUT => 5,
                CURLOPT_HTTPHEADER => ['Content-Type: application/x-www-form-urlencoded'],
            ]);
            $raw = curl_exec($ch);
            if ($raw === false) {
                $transportErr = curl_error($ch) ?: 'cURL error contacting Cloudflare.';
            }
            curl_close($ch);
        }
    } else {
        $ctx = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
                'content' => $encoded,
                'timeout' => 10,
                'ignore_errors' => true,
            ],
        ]);
        $raw = @file_get_contents($url, false, $ctx);
        if ($raw === false) {
            $transportErr = 'Could not reach Cloudflare siteverify endpoint.';
        }
    }

    if (!is_string($raw) || trim($raw) === '') {
        return [
            'ok' => false,
            'hostname' => null,
            'challengeTs' => null,
            'errorCodes' => ['network-error'],
            'error' => $transportErr ?? 'Empty response from Cloudflare Turnstile.',
        ];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        return [
            'ok' => false,
            'hostname' => null,
            'challengeTs' => null,
            'errorCodes' => ['bad-response'],
            'error' => 'Invalid JSON returned by Cloudflare Turnstile.',
        ];
    }

    $codes = [];
    if (is_array($decoded['error-codes'] ?? null)) {
        foreach ($decoded['error-codes'] as $c) {
            if (is_string($c) && $c !== '') {
                $codes[] = $c;
            }
        }
    }

    $ok = (bool) ($decoded['success'] ?? false);
    return [
        'ok' => $ok,
        'hostname' => is_string($decoded['hostname'] ?? null) ? $decoded['hostname'] : null,
        'challengeTs' => is_string($decoded['challenge_ts'] ?? null) ? $decoded['challenge_ts'] : null,
        'errorCodes' => $codes,
        'error' => $ok ? null : ($codes !== [] ? implode(', ', $codes) : 'Verification failed.'),
    ];
}

/** @return array{gaMeasurementId:string,gtmId:string,siteVerification:string,siteKitSnippet:string,updatedAt:?string,updatedBy:?string} */
function bridge_default_analytics(): array
{
    return [
        'gaMeasurementId' => '',
        'gtmId' => '',
        'siteVerification' => '',
        'siteKitSnippet' => '',
        'updatedAt' => null,
        'updatedBy' => null,
    ];
}

/** @return array{gaMeasurementId:string,gtmId:string,siteVerification:string,siteKitSnippet:string,updatedAt:?string,updatedBy:?string} */
function bridge_normalize_analytics(array $raw): array
{
    $ga = is_string($raw['gaMeasurementId'] ?? null) ? strtoupper(trim($raw['gaMeasurementId'])) : '';
    if ($ga !== '' && !preg_match('/^(G|GT|AW|DC)-[A-Z0-9]{4,20}$/', $ga)) {
        $ga = '';
    }
    $gtm = is_string($raw['gtmId'] ?? null) ? strtoupper(trim($raw['gtmId'])) : '';
    if ($gtm !== '' && !preg_match('/^GTM-[A-Z0-9]{4,20}$/', $gtm)) {
        $gtm = '';
    }
    $verify = is_string($raw['siteVerification'] ?? null) ? trim($raw['siteVerification']) : '';
    if ($verify !== '' && preg_match('/content=["\']([^"\']+)["\']/i', $verify, $m)) {
        $verify = trim($m[1]);
    }
    $verify = substr(preg_replace('/[^a-zA-Z0-9._-]/', '', $verify) ?? '', 0, 160);
    $snippet = is_string($raw['siteKitSnippet'] ?? null) ? trim($raw['siteKitSnippet']) : '';
    $snippet = substr($snippet, 0, 12000);
    return [
        'gaMeasurementId' => $ga,
        'gtmId' => $gtm,
        'siteVerification' => $verify,
        'siteKitSnippet' => $snippet,
        'updatedAt' => is_string($raw['updatedAt'] ?? null) && trim($raw['updatedAt']) !== '' ? trim($raw['updatedAt']) : null,
        'updatedBy' => is_string($raw['updatedBy'] ?? null) && trim($raw['updatedBy']) !== '' ? trim($raw['updatedBy']) : null,
    ];
}

/** @return array{gaMeasurementId:string,gtmId:string,siteVerification:string,siteKitSnippet:string,updatedAt:?string,updatedBy:?string} */
function bridge_read_analytics(?mysqli $db): array
{
    if (!($db instanceof mysqli)) {
        $cached = bridge_cache_read('analytics');
        return bridge_normalize_analytics($cached ?? []);
    }
    $stmt = $db->prepare('select sort_order from gallery_settings where category = ? limit 1');
    if (!$stmt) {
        return bridge_default_analytics();
    }
    $key = BRIDGE_ANALYTICS_KEY;
    $stmt->bind_param('s', $key);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$row || !isset($row['sort_order'])) {
        return bridge_default_analytics();
    }
    $decoded = json_decode((string) $row['sort_order'], true);
    return bridge_normalize_analytics(is_array($decoded) ? $decoded : []);
}

function bridge_write_analytics(mysqli $db, array $cfg): bool
{
    $normalized = bridge_normalize_analytics($cfg);
    $payload = json_encode($normalized, JSON_UNESCAPED_SLASHES);
    if (!is_string($payload)) {
        return false;
    }
    $stmt = $db->prepare(
        'insert into gallery_settings (category, sort_order) values (?, ?)
         on duplicate key update sort_order = values(sort_order)'
    );
    if (!$stmt) {
        return false;
    }
    $key = BRIDGE_ANALYTICS_KEY;
    $stmt->bind_param('ss', $key, $payload);
    $ok = $stmt->execute();
    $stmt->close();
    if ($ok) {
        bridge_cache_write('analytics', $normalized);
    }
    return (bool) $ok;
}
