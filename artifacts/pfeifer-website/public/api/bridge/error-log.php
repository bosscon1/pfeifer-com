<?php
declare(strict_types=1);

require __DIR__ . '/lib.php';

bridge_require_user();

$candidates = [];
$configured = trim((string) ini_get('error_log'));
if ($configured !== '' && $configured !== 'syslog') {
    $candidates[] = $configured;
}

$docRoot = rtrim((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''), '/');
if ($docRoot !== '') {
    $candidates[] = $docRoot . '/php_errorlog';
    $candidates[] = $docRoot . '/error_log';
    $candidates[] = $docRoot . '/api/bridge/php_errorlog';
}
$candidates[] = __DIR__ . '/php_errorlog';
$candidates[] = __DIR__ . '/error_log';

$logPath = null;
foreach (array_unique($candidates) as $candidate) {
    if (is_file($candidate) && is_readable($candidate)) {
        $logPath = $candidate;
        break;
    }
}

if ($logPath === null) {
    bridge_json([
        'ok' => true,
        'source' => null,
        'lines' => [],
        'note' => 'No PHP error log file was found on the server.',
    ]);
}

$size = filesize($logPath);
$maxBytes = 65536;
$fh = fopen($logPath, 'rb');
if ($fh === false) {
    bridge_json(['ok' => false, 'error' => 'Could not open server error log.'], 500);
}

if (is_int($size) && $size > $maxBytes) {
    fseek($fh, -$maxBytes, SEEK_END);
    // Skip partial first line
    fgets($fh);
}

$content = stream_get_contents($fh);
fclose($fh);

$rawLines = preg_split("/\r\n|\n|\r/", (string) $content) ?: [];
$filtered = [];
foreach ($rawLines as $line) {
    $trimmed = trim($line);
    if ($trimmed === '') {
        continue;
    }
    // Redact anything resembling a password or secret assignment
    $sanitized = preg_replace(
        '/(password|passwd|secret|token|authorization)\s*[:=]\s*\S+/i',
        '$1=[REDACTED]',
        $trimmed
    );
    $filtered[] = is_string($sanitized) ? $sanitized : $trimmed;
}

$tail = array_slice($filtered, -150);

bridge_json([
    'ok' => true,
    'source' => basename($logPath),
    'lines' => $tail,
    'updatedAt' => date('c', filemtime($logPath) ?: time()),
]);
