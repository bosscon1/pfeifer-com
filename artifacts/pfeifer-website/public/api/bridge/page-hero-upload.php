<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'POST required.'], 405);
}

bridge_require_user();
bridge_require_request_protection();

$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
if (str_contains($contentType, 'application/json')) {
    $raw = file_get_contents('php://input');
    $body = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($body)) {
        bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
    }
    $path = bridge_normalize_page_path((string) ($body['path'] ?? ''));
    if (!$path) {
        bridge_json(['ok' => false, 'error' => 'Invalid page path.'], 400);
    }
    try {
        $db = bridge_db();
        $heroes = bridge_read_page_heroes($db);
        if (!empty($body['reset'])) {
            unset($heroes[$path]);
        } elseif (isset($body['src'])) {
            // Use a photo already on the site. xAI only fills headers nobody has set.
            $src = trim((string) $body['src']);
            if (!bridge_is_safe_inline_src($src)) {
                $db->close();
                bridge_json(['ok' => false, 'error' => 'Choose a valid site image path.'], 400);
            }
            if (!isset($heroes[$path])) {
                $heroes[$path] = ['url' => $src, 'overlay' => 55, 'focusX' => 50, 'focusY' => 50, 'ai' => true];
                $alt = trim((string) ($body['alt'] ?? ''));
                if ($alt !== '') $heroes[$path]['alt'] = substr($alt, 0, 240);
            }
        } elseif (isset($heroes[$path])) {
            if (array_key_exists('overlay', $body) && is_numeric($body['overlay'])) {
                $heroes[$path]['overlay'] = max(0, min(80, (int) round((float) $body['overlay'])));
            }
            if (array_key_exists('focusX', $body) && is_numeric($body['focusX'])) {
                $heroes[$path]['focusX'] = max(0, min(100, (int) round((float) $body['focusX'])));
            }
            if (array_key_exists('focusY', $body) && is_numeric($body['focusY'])) {
                $heroes[$path]['focusY'] = max(0, min(100, (int) round((float) $body['focusY'])));
            }
        }
        $ok = bridge_write_page_heroes($db, $heroes);
        $db->close();
    } catch (Throwable $e) {
        bridge_log($e);
        bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
    }
    if (!$ok) {
        error_log('[pfeifer bridge] Failed to write page hero setting for ' . $path);
        bridge_json(['ok' => false, 'error' => 'Could not update page header image.'], 500);
    }
    bridge_json(['ok' => true, 'path' => $path, 'hero' => $heroes[$path] ?? null, 'heroes' => $heroes]);
}

$path = bridge_normalize_page_path((string) ($_POST['path'] ?? ''));
if (!$path) {
    bridge_json(['ok' => false, 'error' => 'Invalid page path.'], 400);
}

$file = $_FILES['file'] ?? null;
if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    bridge_json(['ok' => false, 'error' => 'Choose a JPG, PNG, or WebP image.'], 400);
}
if (($file['size'] ?? 0) > 15 * 1024 * 1024) {
    bridge_json(['ok' => false, 'error' => 'Keep header images under 15 MB.'], 400);
}

$tmp = (string) ($file['tmp_name'] ?? '');
$info = @getimagesize($tmp);
if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
    bridge_json(['ok' => false, 'error' => 'Upload a valid JPG, PNG, or WebP image.'], 400);
}

$ext = match ($info[2]) {
    IMAGETYPE_PNG => 'png',
    IMAGETYPE_WEBP => 'webp',
    default => 'jpg',
};

$dir = bridge_media_root() . '/page-heroes';
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    error_log('[pfeifer bridge] Could not create page-heroes folder: ' . $dir);
    bridge_json(['ok' => false, 'error' => 'Could not create page-heroes folder.'], 500);
}

$slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($path)) ?? '', '-') ?: 'home';
$filename = sprintf('hero-%s-%s.%s', substr($slug, 0, 40), bin2hex(random_bytes(6)), $ext);
$dest = $dir . '/' . $filename;
if (!move_uploaded_file($tmp, $dest)) {
    error_log('[pfeifer bridge] move_uploaded_file failed for page hero: ' . $dest);
    bridge_json(['ok' => false, 'error' => 'Could not save uploaded image.'], 500);
}

$overlay = isset($_POST['overlay']) && is_numeric($_POST['overlay'])
    ? max(0, min(80, (int) $_POST['overlay']))
    : 55;
$focusX = isset($_POST['focusX']) && is_numeric($_POST['focusX'])
    ? max(0, min(100, (int) round((float) $_POST['focusX'])))
    : 50;
$focusY = isset($_POST['focusY']) && is_numeric($_POST['focusY'])
    ? max(0, min(100, (int) round((float) $_POST['focusY'])))
    : 50;
$url = bridge_media_url('page-heroes/' . $filename);

try {
    $db = bridge_db();
    $heroes = bridge_read_page_heroes($db);
    $heroes[$path] = ['url' => $url, 'overlay' => $overlay, 'focusX' => $focusX, 'focusY' => $focusY];
    $ok = bridge_write_page_heroes($db, $heroes);
    $db->close();
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}
if (!$ok) {
    error_log('[pfeifer bridge] Failed to save page hero setting for ' . $path);
    bridge_json(['ok' => false, 'error' => 'Could not save header image setting.'], 500);
}

bridge_json(['ok' => true, 'path' => $path, 'hero' => $heroes[$path], 'heroes' => $heroes]);
