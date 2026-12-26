<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

// Asks xAI which uploaded photos suit a blog article. It only returns photo ids;
// the browser saves the choices through the normal photo endpoints.

bridge_require_user();
bridge_require_request_protection();
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'Use POST.'], 405);
}
// Release the session lock so a slow request does not block other admin calls.
session_write_close();

$raw = file_get_contents('php://input');
$body = is_string($raw) && strlen($raw) <= 4000000 ? json_decode($raw, true) : null;
if (!is_array($body) || !is_array($body['candidates'] ?? null) || !is_array($body['spots'] ?? null)) {
    bridge_json(['ok' => false, 'error' => 'Send an article, its photo spots, and candidate photos.'], 400);
}
$mode = ($body['mode'] ?? '') === 'choose' ? 'choose' : 'shortlist';

$cfg = bridge_config();
$apiKey = trim((string) ($cfg['xai_api_key'] ?? ''));
if ($apiKey === '') {
    bridge_json(['ok' => false, 'error' => 'Add xai_api_key to api/bridge/config.php to choose article photos.'], 503);
}
if (!function_exists('curl_init')) {
    bridge_json(['ok' => false, 'error' => 'PHP cURL is not available on this server.'], 503);
}
$model = trim((string) ($cfg['xai_model'] ?? '')) ?: 'grok-4.7';

$clean = static fn($value, int $max): string => substr(trim((string) preg_replace('/[\x00-\x1F]+/', ' ', (string) $value)), 0, $max);
$spots = [];
foreach (array_slice($body['spots'], 0, 12) as $i => $label) {
    $spots[] = ($i + 1) . '. ' . $clean($label, 160);
}
$intro = 'Article title: ' . $clean($body['title'] ?? '', 200) . "\nArticle text: " . $clean($body['summary'] ?? '', 2000)
    . "\nIn-article photo spots:\n" . ($spots ? implode("\n", $spots) : 'none');

$content = [['type' => 'text', 'text' => $intro . "\nCandidate photos:"]];
foreach (array_slice($body['candidates'], 0, $mode === 'choose' ? 8 : 2000) as $photo) {
    if (!is_array($photo)) continue;
    $line = $clean($photo['id'] ?? '', 12) . ': ' . $clean($photo['about'] ?? '', 240);
    $content[] = ['type' => 'text', 'text' => $line];
    $dataUrl = (string) ($photo['dataUrl'] ?? '');
    if ($mode === 'choose' && preg_match('#^data:image/jpeg;base64,[A-Za-z0-9+/=]+$#', $dataUrl)) {
        $content[] = ['type' => 'image_url', 'image_url' => ['url' => $dataUrl, 'detail' => 'low']];
    }
}

$system = 'You choose photos for blog articles of Pfeifer Building Company, a builder in Georgia. A photo must show the subject the article is about. Never pick an unrelated subject just to fill a spot. ';
$system .= $mode === 'choose'
    ? 'Look at the images. Choose one header photo (a wide, clear, attractive view) and one photo for each in-article spot, never using a photo twice. Use null when nothing fits. Return ONLY JSON: {"header": "p1" or null, "spots": ["p2", null]} with one entry per spot, in order.'
    : 'From the descriptions, pick up to 8 photos that could suit this article, best first. Return ONLY JSON: {"ids": ["p1", "p2"]}. Return {"ids": []} if none fit.';

$payload = json_encode([
    'model' => $model,
    'reasoning_effort' => 'low',
    'messages' => [
        ['role' => 'system', 'content' => $system],
        ['role' => 'user', 'content' => $content],
    ],
], JSON_INVALID_UTF8_SUBSTITUTE);

set_time_limit(120);
$ch = curl_init('https://api.x.ai/v1/chat/completions');
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'Authorization: Bearer ' . $apiKey],
    CURLOPT_POSTFIELDS => $payload,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_TIMEOUT => 90,
]);
$response = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if (!is_string($response) || $status !== 200) {
    error_log('[pfeifer bridge] xAI article photo pick failed with HTTP ' . $status);
    bridge_json(['ok' => false, 'error' => 'xAI could not choose photos (HTTP ' . $status . '). Check the API key and billing.'], 502);
}

$decoded = json_decode($response, true);
$text = (string) ($decoded['choices'][0]['message']['content'] ?? '');
$start = strpos($text, '{');
$end = strrpos($text, '}');
$result = $start !== false && $end !== false ? json_decode(substr($text, $start, $end - $start + 1), true) : null;
if (!is_array($result)) {
    bridge_json(['ok' => false, 'error' => 'xAI returned no usable choice.'], 502);
}

bridge_json(['ok' => true, 'result' => $result]);
