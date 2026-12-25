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

    $slotId = bridge_normalize_slot_id((string) ($body['slotId'] ?? ''));
    if (!$slotId) {
        bridge_json(['ok' => false, 'error' => 'Invalid inline photo slot.'], 400);
    }

    $isReset = !empty($body['reset']);
    $entry = null;
    if (!$isReset) {
        $src = trim((string) ($body['src'] ?? ''));
        if (!bridge_is_safe_inline_src($src)) {
            bridge_json(['ok' => false, 'error' => 'Choose a valid site image path.'], 400);
        }
        $entry = [
            'src' => $src,
            'updatedAt' => date('c'),
        ];
        $alt = trim((string) ($body['alt'] ?? ''));
        if ($alt !== '') {
            $entry['alt'] = substr($alt, 0, 240);
        }
        if (!empty($body['ai'])) {
            $entry['ai'] = true;
        }
        if (isset($body['focusX']) && is_numeric($body['focusX'])) {
            $entry['focusX'] = max(0, min(100, (int) round((float) $body['focusX'])));
        }
        if (isset($body['focusY']) && is_numeric($body['focusY'])) {
            $entry['focusY'] = max(0, min(100, (int) round((float) $body['focusY'])));
        }
    }

    try {
        $db = bridge_db();
        $manifest = bridge_read_inline_photos($db);
        if ($isReset) {
            unset($manifest[$slotId]);
        } elseif ($entry !== null && !(!empty($entry['ai']) && isset($manifest[$slotId]))) {
            // An automatic pick never replaces a photo that is already there.
            $manifest[$slotId] = $entry;
        }
        $ok = bridge_write_inline_photos($db, $manifest);
        $db->close();
    } catch (Throwable $e) {
        bridge_log($e);
        bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
    }
    if (!$ok) {
        error_log('[pfeifer bridge] Failed to write inline photo setting for ' . $slotId);
        bridge_json(['ok' => false, 'error' => 'Could not save inline photo setting.'], 500);
    }
    bridge_json(['ok' => true, 'slotId' => $slotId, 'manifest' => $manifest]);
}

$slotId = bridge_normalize_slot_id((string) ($_POST['slotId'] ?? ''));
if (!$slotId) {
    bridge_json(['ok' => false, 'error' => 'Invalid inline photo slot.'], 400);
}

$file = $_FILES['file'] ?? null;
if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    bridge_json(['ok' => false, 'error' => 'Choose a JPG, PNG, or WebP image.'], 400);
}
if (($file['size'] ?? 0) > 15 * 1024 * 1024) {
    bridge_json(['ok' => false, 'error' => 'Keep inline photos under 15 MB.'], 400);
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

$dir = bridge_media_root() . '/inline';
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    error_log('[pfeifer bridge] Could not create inline photos folder: ' . $dir);
    bridge_json(['ok' => false, 'error' => 'Could not create inline photos folder.'], 500);
}

$filename = sprintf('inline-%s-%s.%s', substr($slotId, 0, 48), bin2hex(random_bytes(6)), $ext);
$dest = $dir . '/' . $filename;
if (!move_uploaded_file($tmp, $dest)) {
    error_log('[pfeifer bridge] move_uploaded_file failed for inline photo: ' . $dest);
    bridge_json(['ok' => false, 'error' => 'Could not save uploaded image.'], 500);
}

$url = bridge_media_url('inline/' . $filename);
$entry = [
    'src' => $url,
    'updatedAt' => date('c'),
];
$alt = trim((string) ($_POST['alt'] ?? ''));
if ($alt !== '') {
    $entry['alt'] = substr($alt, 0, 240);
}
if (isset($_POST['focusX']) && is_numeric($_POST['focusX'])) {
    $entry['focusX'] = max(0, min(100, (int) round((float) $_POST['focusX'])));
}
if (isset($_POST['focusY']) && is_numeric($_POST['focusY'])) {
    $entry['focusY'] = max(0, min(100, (int) round((float) $_POST['focusY'])));
}

try {
    $db = bridge_db();
    $manifest = bridge_read_inline_photos($db);
    $manifest[$slotId] = $entry;
    $ok = bridge_write_inline_photos($db, $manifest);
    $db->close();
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}
if (!$ok) {
    error_log('[pfeifer bridge] Failed to save inline photo setting for ' . $slotId);
    bridge_json(['ok' => false, 'error' => 'Could not save inline photo setting.'], 500);
}

bridge_json(['ok' => true, 'slotId' => $slotId, 'entry' => $entry, 'manifest' => $manifest]);
