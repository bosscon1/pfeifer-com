<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

bridge_require_user();
bridge_require_request_protection();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'Use POST.'], 405);
}

try {
    $raw = file_get_contents('php://input');
    $body = is_string($raw) ? json_decode($raw, true) : null;
    $category = is_array($body) ? bridge_category((string) ($body['category'] ?? '')) : null;
    $name = is_array($body) ? (string) ($body['name'] ?? '') : '';
    $isLegacyJpg = (bool) preg_match('/^pfeifer-[a-z0-9-]+-[a-f0-9]{20}\.jpg$/', $name);
    $isManagedWebp = (bool) preg_match('/^[a-z0-9][a-z0-9-]{2,90}\.webp$/', $name) && !str_ends_with($name, '-thumb.webp');
    if (!$category || (!$isLegacyJpg && !$isManagedWebp)) {
        bridge_json(['ok' => false, 'error' => 'That photo cannot be deleted.'], 400);
    }
    $path = bridge_media_path($category, $name);
    if (!is_file($path)) bridge_json(['ok' => false, 'error' => 'That photo was not found.'], 404);
    $thumb = str_ends_with($name, '.webp')
        ? preg_replace('/\.webp$/', '-thumb.webp', $name)
        : preg_replace('/\.jpg$/', '-thumb.jpg', $name);
    @unlink($path);
    @unlink(bridge_media_path($category, $thumb));
    // A later upload may reuse the name, so its smaller copies must go too.
    foreach ([$name, $thumb] as $gone) {
        foreach (glob(dirname(__DIR__, 2) . '/uploads/w/*/uploads/galleries/' . $category . '/' . $gone . '.webp') ?: [] as $copy) {
            @unlink($copy);
        }
    }
    $db = bridge_db();
    bridge_delete_gallery_photo_meta($db, $category, $name);
    $current = bridge_settings_for_category($db, $category);
    $order = array_values(array_filter($current['order'] ?? [], static fn(string $value): bool => $value !== $name));
    $featured = ($current['featured'] ?? null) === $name ? ($order[0] ?? null) : ($current['featured'] ?? null);
    $orderJson = json_encode($order, JSON_UNESCAPED_SLASHES);
    $stmt = $db->prepare('update gallery_settings set featured = ?, sort_order = ? where category = ?');
    if ($stmt) {
        $stmt->bind_param('sss', $featured, $orderJson, $category);
        $stmt->execute();
        $stmt->close();
    }
    $folder = bridge_media_folder($db, $category);
    $db->close();
    bridge_json(['ok' => true, 'deleted' => $name, 'folder' => $folder]);
} catch (Throwable $error) {
    bridge_log($error);
    bridge_json(['ok' => false, 'error' => 'Could not delete that photo.'], 500);
}