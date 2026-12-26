<?php
declare(strict_types=1);
// Sends visitors on for redirects changed in Site admin (see .htaccess).
$path = strtolower(rawurldecode((string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH)));
$to = '';
if (preg_match('#^/[a-z0-9_./-]+$#', $path) && !str_contains($path, '..')) {
    $file = dirname(__DIR__, 2) . '/uploads/redirects' . $path . '_to';
    $to = is_file($file) ? trim((string) file_get_contents($file)) : '';
}
if ($to === '') {
    http_response_code(404);
    exit('Page not found.');
}
$query = (string) ($_SERVER['QUERY_STRING'] ?? '');
// Cached briefly, so a later change in admin reaches returning visitors.
header('Cache-Control: max-age=3600');
header('Location: ' . $to . ($query !== '' ? '?' . $query : ''), true, 301);
