<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    bridge_json(['ok' => false, 'error' => 'Use GET.'], 405);
}

/**
 * Convert a media folder record into the public album shape consumed by
 * ServicePage and the homepage service cards.
 */
function bridge_public_album(?mysqli $db, string $category): array
{
    if ($db instanceof mysqli) {
        $folder = bridge_media_folder($db, $category);
    } else {
        $files = bridge_media_files($category);
        $large = array_values(array_filter($files, static fn(array $file): bool => $file['kind'] === 'large'));
        $order = array_column($large, 'name');
        $folder = [
            'category' => $category,
            'files' => $files,
            'featured' => $order[0] ?? null,
            'order' => $order,
            'overlay' => 55,
            'videoUrl' => null,
        ];
    }

    $byName = [];
    foreach ($folder['files'] as $file) {
        $byName[$file['name']] = $file;
    }

    $photos = [];
    foreach ($folder['order'] as $name) {
        $large = $byName[$name] ?? null;
        if (!$large) {
            continue;
        }
        $thumbName = preg_replace('/\.jpe?g$/i', '-thumb.jpg', $name);
        $thumb = is_string($thumbName) ? ($byName[$thumbName] ?? null) : null;
        $alt = preg_replace('/\.jpe?g$/i', '', $name) ?? $name;
        $alt = str_replace('-', ' ', $alt);
        $photos[] = [
            'name' => $name,
            'src' => $thumb ? $thumb['url'] : $large['url'],
            'fullSrc' => $large['url'],
            'alt' => $alt,
        ];
    }

    $featuredName = $folder['featured'] ?? null;
    $featuredUrl = is_string($featuredName) && isset($byName[$featuredName])
        ? $byName[$featuredName]['url']
        : ($photos[0]['fullSrc'] ?? null);

    return [
        'category' => $category,
        'featured' => $featuredName,
        'featuredUrl' => $featuredUrl,
        'overlay' => (int) ($folder['overlay'] ?? 55),
        'videoUrl' => $folder['videoUrl'] ?? null,
        'photos' => $photos,
        'photosPerPage' => bridge_read_photos_per_page($db),
    ];
}

$db = null;
try {
    $db = bridge_db();
} catch (Throwable) {
    $db = null;
}

try {
    if (isset($_GET['page_heroes']) && $_GET['page_heroes'] === '1') {
        $heroes = bridge_read_page_heroes($db);
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_json(['ok' => true, 'heroes' => $heroes]);
    }

    if (isset($_GET['inline_photos']) && $_GET['inline_photos'] === '1') {
        $manifest = bridge_read_inline_photos($db);
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_json(['ok' => true, 'manifest' => $manifest]);
    }

    $requested = trim((string) ($_GET['category'] ?? ''));
    if ($requested !== '') {
        $category = bridge_category($requested);
        if (!$category) {
            if ($db instanceof mysqli) {
                $db->close();
            }
            bridge_json(['ok' => false, 'error' => 'Unknown gallery.'], 400);
        }
        $album = bridge_public_album($db, $category);
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_json(['ok' => true, 'album' => $album]);
    }

    $albums = [];
    foreach (BRIDGE_CATEGORIES as $category) {
        $albums[$category] = bridge_public_album($db, $category);
    }
    if ($db instanceof mysqli) {
        $db->close();
    }
    bridge_json(['ok' => true, 'albums' => $albums]);
} catch (Throwable $error) {
    if ($db instanceof mysqli) {
        $db->close();
    }
    bridge_log($error);
    bridge_json(['ok' => false, 'error' => 'Could not load gallery.'], 503);
}
