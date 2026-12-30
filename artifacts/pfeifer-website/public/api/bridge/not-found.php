<?php
declare(strict_types=1);
// The site's "page not found" page (see .htaccess). Records the missing address.
require __DIR__ . '/redirect-lib.php';

$path = bridge_visit_path();
// An admin redirect also covers the same address typed with capital letters.
$to = bridge_redirect_target($path);
if ($to !== '') {
    bridge_send_redirect($path, $to);
    exit;
}

http_response_code(404);
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-store');
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Page not found | Pfeifer Building Company</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>
  body{margin:0;font-family:"DM Sans","Segoe UI",Arial,sans-serif;background:#fff;color:#1c1f24;text-align:center}
  header{background:#004aad;padding:1rem}
  header img{height:56px;width:auto}
  main{max-width:36rem;margin:0 auto;padding:4rem 1.25rem}
  p{color:#5b616b;line-height:1.6}
  a.btn{display:inline-block;margin:.5rem .35rem 0;border:1px solid #004aad;padding:.85rem 1.25rem;font-size:.85rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;color:#004aad}
  a.main{background:#004aad;color:#fff}
</style>
</head>
<body>
<header><a href="/"><img src="/images/logo.png" alt="Pfeifer Building Company"></a></header>
<main>
  <h1>We can’t find that page.</h1>
  <p>It may have moved. Start from the home page, or get in touch and we’ll point you the right way.</p>
  <a class="btn main" href="/">Home</a>
  <a class="btn" href="/contact/">Contact us</a>
</main>
</body>
</html>
<?php
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET' && !bridge_visit_is_noise($path)) {
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    }
    bridge_record_visit('404', $path);
}
