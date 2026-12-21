<?php
declare(strict_types=1);

/**
 * SiteGround form handler. Emails the active admin email configured in
 * /admin/contact/ (defaults to office@pfeiferbuild.com).
 * Supports both AJAX JSON responses and classic HTML form POSTs.
 */

$bridgeLib = __DIR__ . '/api/bridge/lib.php';
if (is_file($bridgeLib)) {
    require_once $bridgeLib;
}

function field(string $key, int $max = 2000): string
{
    $value = trim((string) ($_POST[$key] ?? ''));
    $value = str_replace(["\r", "\n"], ' ', $value);
    if (function_exists('mb_substr')) {
        return mb_substr($value, 0, $max);
    }
    return substr($value, 0, $max);
}

function wants_json(): bool
{
    $accept = strtolower((string) ($_SERVER['HTTP_ACCEPT'] ?? ''));
    return str_contains($accept, 'application/json');
}

function respond_json(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES);
    exit;
}

function page(string $title, string $bodyHtml): never
{
    header('Content-Type: text/html; charset=UTF-8');
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">';
    echo '<meta name="viewport" content="width=device-width, initial-scale=1">';
    echo '<title>' . htmlspecialchars($title, ENT_QUOTES, 'UTF-8') . '</title>';
    echo '<style>
      body{margin:0;font-family:"Segoe UI",sans-serif;background:#fff;color:#1c1f24}
      .bar{background:#3a4048;color:#fff;padding:1rem 1.25rem;font-weight:700;letter-spacing:.08em}
      .wrap{max-width:40rem;margin:3rem auto;padding:0 1.25rem}
      a{color:#1e4f9a}
      .btn{display:inline-block;margin-top:1.5rem;background:#1e4f9a;color:#fff;text-decoration:none;padding:.85rem 1.25rem;font-size:.85rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
    </style></head><body>';
    echo '<div class="bar">PFEIFER BUILDING COMPANY</div><div class="wrap">';
    echo $bodyHtml;
    echo '</div></body></html>';
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    if (wants_json()) {
        respond_json(['ok' => false, 'error' => 'POST required.'], 405);
    }
    header('Location: /contact/', true, 302);
    exit;
}

if (field('website', 200) !== '') {
    if (wants_json()) {
        respond_json(['ok' => true, 'message' => 'Thanks. We have your request.']);
    }
    page('Request received', '<h1>Thanks</h1><p>We have your request.</p><a class="btn" href="/">Back to home</a>');
}

$name = field('name', 200);
$phone = field('phone', 80);
$email = field('email', 200);
$city = field('city', 200);
$project = field('project_type', 80);
$preferred = field('preferred', 40);
$smsConsent = field('sms_consent', 16) === 'yes' ? 'Yes' : 'No';
$message = trim((string) ($_POST['message'] ?? ''));
if (function_exists('mb_substr')) {
    $message = mb_substr($message, 0, 4000);
} else {
    $message = substr($message, 0, 4000);
}

if ($name === '' || ($phone === '' && $email === '')) {
    if (wants_json()) {
        respond_json(['ok' => false, 'error' => 'Please include your name and a phone number or email.'], 400);
    }
    page(
        'Missing information',
        '<h1>We need a little more</h1><p>Please include your name and a phone number or email so we can reach you.</p><a class="btn" href="/contact/">Back to the form</a>'
    );
}

if (function_exists('bridge_active_turnstile_server') && function_exists('bridge_verify_turnstile_token')) {
    $turnstile = bridge_active_turnstile_server();
    if (!empty($turnstile['enabled']) && $turnstile['siteKey'] !== '' && $turnstile['secretKey'] !== '') {
        $cfToken = field('cf-turnstile-response', 4096);
        if ($cfToken === '') {
            if (wants_json()) {
                respond_json(['ok' => false, 'error' => 'Please complete the human verification check and try again.'], 400);
            }
            page(
                'Verification required',
                '<h1>Verification required</h1><p>Please complete the human verification check on the contact form and try again.</p><a class="btn" href="/contact/">Back to the form</a>'
            );
        }
        $check = bridge_verify_turnstile_token(
            $turnstile['secretKey'],
            $cfToken,
            isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : null
        );
        if (!$check['ok']) {
            error_log('[pfeifer contact.php] Turnstile verification failed: ' . ($check['error'] ?? 'unknown'));
            if (wants_json()) {
                respond_json(['ok' => false, 'error' => 'Human verification failed. Please refresh the check and try again.'], 400);
            }
            page(
                'Verification failed',
                '<h1>Verification failed</h1><p>We could not verify the anti-spam check. Please return to the form and try again.</p><a class="btn" href="/contact/">Try again</a>'
            );
        }
    }
}

$to = function_exists('bridge_active_admin_email')
    ? bridge_active_admin_email()
    : 'office@pfeiferbuild.com';
$ccRawList = function_exists('bridge_active_cc_emails')
    ? bridge_active_cc_emails()
    : [];
$ccList = array_values(array_filter(
    $ccRawList,
    static fn(string $addr): bool => strtolower($addr) !== strtolower($to)
));

$subject = 'Website bid request from ' . $name;
$lines = [
    'Name: ' . $name,
    'Phone: ' . $phone,
    'Email: ' . $email,
    'City / neighborhood: ' . $city,
    'Project type: ' . $project,
    'Preferred contact: ' . $preferred,
    'Phone/text consent: ' . $smsConsent,
    '',
    $message,
];
$body = implode("\n", $lines);

$reply = ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) ? $email : $to;
$headers = [
    'From: Pfeifer Website <office@pfeiferbuild.com>',
    'Reply-To: ' . $reply,
];
if ($ccList !== []) {
    $headers[] = 'Cc: ' . implode(', ', $ccList);
}
$headers[] = 'Content-Type: text/plain; charset=UTF-8';
$headers[] = 'X-Mailer: Pfeifer-contact.php';

$sent = @mail($to, $subject, $body, implode("\r\n", $headers));

if ($sent) {
    if (wants_json()) {
        respond_json([
            'ok' => true,
            'recipient' => $to,
            'cc' => $ccList,
            'message' => 'Thanks. We have your request and will follow up shortly.',
        ]);
    }
    page(
        'Request sent',
        '<h1>Thanks. We have it.</h1><p>Someone from the Tyrone office will follow up. If you need us sooner, call <a href="tel:7704871380">770-487-1380</a>.</p><a class="btn" href="/">Back to home</a>'
    );
}

error_log('[pfeifer contact.php] mail() failed when sending bid request to ' . $to);

if (wants_json()) {
    respond_json([
        'ok' => false,
        'error' => 'The server could not send email right now. Please call 770-487-1380 or email ' . $to . '.',
    ], 500);
}

$safeTo = htmlspecialchars($to, ENT_QUOTES, 'UTF-8');
page(
    'Could not send',
    '<h1>The form did not send</h1><p>Please call <a href="tel:7704871380">770-487-1380</a> or email <a href="mailto:' . $safeTo . '">' . $safeTo . '</a>.</p><a class="btn" href="/contact/">Try again</a>'
);
