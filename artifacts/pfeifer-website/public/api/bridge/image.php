<?php
declare(strict_types=1);
// Makes a smaller WebP copy of a site picture the first time it is asked for
// (see .htaccess). The original is never changed. Copies live in uploads/w/,
// so the web server sends them directly from then on.
require __DIR__ . '/lib.php';

$width = (int) ($_GET['w'] ?? 0);
$src = (string) ($_GET['src'] ?? '');
if (!in_array($width, [480, 828, 1200, 1600], true) || str_contains($src, '..')
    || !preg_match('#^(uploads|images)/(?!w/)[A-Za-z0-9_./-]+\.(jpe?g|png|webp)$#i', $src, $m)) {
    http_response_code(404);
    exit;
}
$public = dirname(__DIR__, 2);
$source = $m[1] === 'uploads' ? bridge_media_root() . substr($src, strlen('uploads')) : $public . '/' . $src;
if (!is_file($source)) {
    http_response_code(404);
    exit;
}

/** If a copy cannot be made, the visitor still gets the picture. */
function bridge_send_original(string $src): never
{
    header('Cache-Control: no-store');
    header('Location: /' . $src, true, 302);
    exit;
}

$info = @getimagesize($source);
// Very large pictures would run the server out of memory.
if (!$info || $info[0] * $info[1] > 50_000_000 || !function_exists('imagewebp')) {
    bridge_send_original($src);
}
@ini_set('memory_limit', '512M');
$image = @imagecreatefromstring((string) file_get_contents($source));
if ($image === false) {
    bridge_send_original($src);
}
// Phone cameras store sideways pictures with a note to turn them.
if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) {
    $turn = [3 => 180, 6 => -90, 8 => 90][(int) (@exif_read_data($source)['Orientation'] ?? 1)] ?? 0;
    if ($turn !== 0) {
        $image = imagerotate($image, $turn, 0);
    }
}
$w = imagesx($image);
$h = imagesy($image);
$targetWidth = min($width, $w);
$targetHeight = max(1, (int) round($h * $targetWidth / $w));
$small = imagecreatetruecolor($targetWidth, $targetHeight);
imagealphablending($small, false);
imagesavealpha($small, true);
imagecopyresampled($small, $image, 0, 0, 0, 0, $targetWidth, $targetHeight, $w, $h);

$limit = $width <= 828 ? 90_000 : 300_000;
$data = '';
foreach ([76, 68, 60, 52, 44] as $quality) {
    ob_start();
    imagewebp($small, null, $quality);
    $data = (string) ob_get_clean();
    if (strlen($data) <= $limit) {
        break;
    }
}
if ($data === '') {
    bridge_send_original($src);
}

$dest = $public . '/uploads/w/' . $width . '/' . $src . '.webp';
if (is_dir(dirname($dest)) || @mkdir(dirname($dest), 0755, true)) {
    $temp = $dest . '.' . bin2hex(random_bytes(4));
    if (@file_put_contents($temp, $data) !== false && !@rename($temp, $dest)) {
        @unlink($temp);
    }
}
header('Content-Type: image/webp');
header('Cache-Control: public, max-age=604800');
header('Content-Length: ' . strlen($data));
echo $data;
