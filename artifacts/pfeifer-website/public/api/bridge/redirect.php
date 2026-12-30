<?php
declare(strict_types=1);
// Sends visitors on for redirects changed in Site admin (see .htaccess).
require __DIR__ . '/redirect-lib.php';

$path = bridge_visit_path();
if (!str_ends_with($path, '/') && !preg_match('/\.[a-z0-9]{1,8}$/', $path)) {
    $path .= '/';
}
$to = bridge_redirect_target($path);
if ($to === '') {
    http_response_code(404);
    exit('Page not found.');
}
bridge_send_redirect($path, $to);
