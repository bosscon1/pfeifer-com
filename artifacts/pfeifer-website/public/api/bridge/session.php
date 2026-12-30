<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';
$user = bridge_user();
if (!$user) {
    // Visitors who are not signed in are normal, not an error.
    bridge_json(['ok' => true, 'user' => null]);
}
bridge_json(['ok' => true, 'user' => $user, 'csrf' => bridge_csrf_token()]);
