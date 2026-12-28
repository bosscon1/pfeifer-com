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
        $dates = bridge_newest_first($files, []);
        $order = array_map('strval', array_keys($dates));
        $folder = [
            'category' => $category,
            'files' => $files,
            'featured' => $order[0] ?? null,
            'order' => $order,
            'dates' => $dates,
            'overlay' => 55,
            'videoUrl' => null,
        ];
    }

    $byName = [];
    foreach ($folder['files'] as $file) {
        $byName[$file['name']] = $file;
    }

    $metaByName = bridge_read_gallery_meta($db, $category);

    $photos = [];
    foreach ($folder['order'] as $name) {
        $large = $byName[$name] ?? null;
        if (!$large) {
            continue;
        }
        $thumbName = preg_match('/\.webp$/i', $name)
            ? preg_replace('/\.webp$/i', '-thumb.webp', $name)
            : preg_replace('/\.jpe?g$/i', '-thumb.jpg', $name);
        $thumb = is_string($thumbName) ? ($byName[$thumbName] ?? null) : null;
        $meta = $metaByName[$name] ?? [];
        $fallbackAlt = str_replace('-', ' ', preg_replace('/\.(?:jpe?g|webp)$/i', '', $name) ?? $name);
        $photo = [
            'name' => $name,
            'src' => $thumb ? $thumb['url'] : $large['url'],
            'fullSrc' => $large['url'],
            'bytes' => $large['bytes'],
            'alt' => (isset($meta['alt']) && $meta['alt'] !== '') ? $meta['alt'] : $fallbackAlt,
        ];
        if (isset($folder['dates'][$name])) $photo['date'] = $folder['dates'][$name];
        if (isset($meta['width'])) $photo['width'] = $meta['width'];
        if (isset($meta['height'])) $photo['height'] = $meta['height'];
        if (isset($meta['city'])) $photo['city'] = $meta['city'];
        if (isset($meta['style'])) $photo['style'] = $meta['style'];
        if (!empty($meta['watermarked'])) $photo['watermarked'] = true;
        $photos[] = $photo;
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

if (isset($_GET['page_heroes']) && $_GET['page_heroes'] === '1') {
    $cached = bridge_cache_read('page-heroes');
    if ($cached !== null) {
        bridge_json(['ok' => true, 'heroes' => $cached]);
    }
    $db = null;
    try {
        $db = bridge_db();
        $heroes = bridge_read_page_heroes($db);
        $db->close();
        bridge_cache_write('page-heroes', $heroes);
        bridge_json(['ok' => true, 'heroes' => $heroes]);
    } catch (Throwable $error) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($error);
        bridge_json(['ok' => true, 'heroes' => []]);
    }
}

if (isset($_GET['inline_photos']) && $_GET['inline_photos'] === '1') {
    $cached = bridge_cache_read('inline-photos');
    if ($cached !== null) {
        bridge_json(['ok' => true, 'manifest' => $cached]);
    }
    $db = null;
    try {
        $db = bridge_db();
        $manifest = bridge_read_inline_photos($db);
        $db->close();
        bridge_cache_write('inline-photos', $manifest);
        bridge_json(['ok' => true, 'manifest' => $manifest]);
    } catch (Throwable $error) {
        if ($db instanceof mysqli) {
            $db->close();
        }
        bridge_log($error);
        bridge_json(['ok' => true, 'manifest' => []]);
    }
}

$db = null;
try {
    $db = bridge_db();
} catch (Throwable $error) {
    bridge_log($error);
    $db = null;
}

try {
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
