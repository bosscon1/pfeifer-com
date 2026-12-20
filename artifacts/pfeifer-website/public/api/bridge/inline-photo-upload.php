<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'POST required.'], 405);
}

bridge_require_user();
bridge_require_request_protection();

try {
    $db = bridge_db();
} catch (Throwable $e) {
    bridge_json(['ok' => false, 'error' => $e->getMessage()], 503);
}

$contentType = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
if (str_contains($contentType, 'application/json')) {
    $raw = file_get_contents('php://input');
    $body = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($body)) {
        $db->close();
        bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
    }

    $slotId = bridge_normalize_slot_id((string) ($body['slotId'] ?? ''));
    if (!$slotId) {
        $db->close();
        bridge_json(['ok' => false, 'error' => 'Invalid inline photo slot.'], 400);
    }

    $manifest = bridge_read_inline_photos($db);
    if (!empty($body['reset'])) {
        unset($manifest[$slotId]);
    } else {
        $src = trim((string) ($body['src'] ?? ''));
        if (!bridge_is_safe_inline_src($src)) {
            $db->close();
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
        $manifest[$slotId] = $entry;
    }

    $ok = bridge_write_inline_photos($db, $manifest);
    $db->close();
    if (!$ok) {
        bridge_json(['ok' => false, 'error' => 'Could not save inline photo setting.'], 500);
    }
    bridge_json(['ok' => true, 'slotId' => $slotId, 'manifest' => $manifest]);
}

$slotId = bridge_normalize_slot_id((string) ($_POST['slotId'] ?? ''));
if (!$slotId) {
    $db->close();
    bridge_json(['ok' => false, 'error' => 'Invalid inline photo slot.'], 400);
}

$file = $_FILES['file'] ?? null;
if (!is_array($file) || ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
    $db->close();
    bridge_json(['ok' => false, 'error' => 'Choose a JPG, PNG, or WebP image.'], 400);
}
if (($file['size'] ?? 0) > 15 * 1024 * 1024) {
    $db->close();
    bridge_json(['ok' => false, 'error' => 'Keep inline photos under 15 MB.'], 400);
}

$tmp = (string) ($file['tmp_name'] ?? '');
$info = @getimagesize($tmp);
if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) {
    $db->close();
    bridge_json(['ok' => false, 'error' => 'Upload a valid JPG, PNG, or WebP image.'], 400);
}

$ext = match ($info[2]) {
    IMAGETYPE_PNG => 'png',
    IMAGETYPE_WEBP => 'webp',
    default => 'jpg',
};

$dir = bridge_media_root() . '/inline';
if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
    $db->close();
    bridge_json(['ok' => false, 'error' => 'Could not create inline photos folder.'], 500);
}

$filename = sprintf('inline-%s-%s.%s', substr($slotId, 0, 48), bin2hex(random_bytes(6)), $ext);
$dest = $dir . '/' . $filename;
if (!move_uploaded_file($tmp, $dest)) {
    $db->close();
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

$manifest = bridge_read_inline_photos($db);
$manifest[$slotId] = $entry;
$ok = bridge_write_inline_photos($db, $manifest);
$db->close();
if (!$ok) {
    bridge_json(['ok' => false, 'error' => 'Could not save inline photo setting.'], 500);
}

bridge_json(['ok' => true, 'slotId' => $slotId, 'entry' => $entry, 'manifest' => $manifest]);
