<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

// Sends one staged gallery photo to xAI and returns a draft tag and alt text.
// The API key stays in config.php and is never returned to the browser.

bridge_require_user();
bridge_require_request_protection();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'Use POST.'], 405);
}
// Release the session lock so a slow request does not block other admin calls.
session_write_close();

$raw = file_get_contents('php://input');
$body = is_string($raw) && strlen($raw) <= 1600000 ? json_decode($raw, true) : null;
if (!is_array($body)) {
    bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
}
$category = bridge_category((string) ($body['category'] ?? ''));
$dataUrl = (string) ($body['dataUrl'] ?? '');
if (!$category || !preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#', $dataUrl)) {
    bridge_json(['ok' => false, 'error' => 'Send a gallery folder and a JPEG preview.'], 400);
}

$cfg = bridge_config();
$apiKey = trim((string) ($cfg['xai_api_key'] ?? ''));
if ($apiKey === '') {
    bridge_json(['ok' => false, 'error' => 'Add xai_api_key to api/bridge/config.php to use Describe with xAI.'], 503);
}
if (!function_exists('curl_init')) {
    bridge_json(['ok' => false, 'error' => 'PHP cURL is not available on this server.'], 503);
}
$model = trim((string) ($cfg['xai_model'] ?? '')) ?: 'grok-4.7';

$clean = static fn(string $value): string => substr(trim((string) preg_replace('/[\x00-\x1F]+/', ' ', $value)), 0, 80);
$style = $clean((string) ($body['style'] ?? '')) ?: $category;
$city = $clean((string) ($body['city'] ?? ''));
$feature = $clean((string) ($body['feature'] ?? ''));

// Keep in step with src/lib/photo-describe.ts.
$system = 'You write photo tags and alt text for Pfeifer Building Company, a builder in Georgia. Describe only what is clearly visible or stated by the user. Never guess a city, brand, wood species, or dimension. Return ONLY JSON with keys "feature" (2 to 4 plain words naming the standout visible detail) and "alt" (one natural sentence, 10 to 18 words, naming the project type, the visible detail, the city only if given, and Pfeifer Building Company).';
$user = 'Project type: ' . $style . '. ' . ($city !== '' ? 'City: ' . $city . '.' : 'City: not given.');
if ($feature !== '') {
    $user .= ' Detail stated by the user: ' . $feature . '.';
}

$payload = json_encode([
    'model' => $model,
    'reasoning_effort' => 'low',
    'messages' => [
        ['role' => 'system', 'content' => $system],
        ['role' => 'user', 'content' => [
            ['type' => 'text', 'text' => $user],
            ['type' => 'image_url', 'image_url' => ['url' => $dataUrl, 'detail' => 'low']],
        ]],
    ],
]);

set_time_limit(150);
// Retry once when xAI is briefly unavailable. A timeout is not retried, since
// that would double an already long wait.
for ($attempt = 1; $attempt <= 2; $attempt++) {
    $ch = curl_init('https://api.x.ai/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $apiKey],
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 60,
    ]);
    $response = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $errno = curl_errno($ch);
    curl_close($ch);
    $temporary = in_array($status, [429, 500, 502, 503, 504], true)
        || in_array($errno, [CURLE_COULDNT_RESOLVE_HOST, CURLE_COULDNT_CONNECT], true);
    if (!$temporary || $attempt === 2) {
        break;
    }
    sleep(2);
}

if (!is_string($response) || $status !== 200) {
    error_log('[pfeifer bridge] xAI describe failed with HTTP ' . $status);
    if ($status === 401 || $status === 403) {
        $reason = 'xAI rejected the request (HTTP ' . $status . '). Check the API key and billing.';
    } elseif ($status === 429) {
        $reason = 'xAI is limiting requests (HTTP 429). Wait a minute, or check billing.';
    } elseif ($status === 0 || $status >= 500) {
        $reason = 'xAI is temporarily unavailable' . ($status ? ' (HTTP ' . $status . ')' : '') . '. Try again shortly.';
    } else {
        $reason = 'xAI could not describe that photo (HTTP ' . $status . ').';
    }
    bridge_json(['ok' => false, 'error' => $reason], 502);
}

$decoded = json_decode($response, true);
$content = (string) ($decoded['choices'][0]['message']['content'] ?? '');
$start = strpos($content, '{');
$end = strrpos($content, '}');
$result = $start !== false && $end !== false ? json_decode(substr($content, $start, $end - $start + 1), true) : null;
$outFeature = is_array($result) && is_string($result['feature'] ?? null) ? substr(trim($result['feature']), 0, 60) : '';
$outAlt = is_array($result) && is_string($result['alt'] ?? null) ? substr(trim($result['alt']), 0, 200) : '';
if ($outFeature === '' && $outAlt === '') {
    bridge_json(['ok' => false, 'error' => 'xAI returned no description.'], 502);
}

bridge_json(['ok' => true, 'feature' => $outFeature, 'alt' => $outAlt]);
