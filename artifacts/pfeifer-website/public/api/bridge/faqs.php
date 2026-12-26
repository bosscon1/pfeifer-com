<?php
declare(strict_types=1);
require __DIR__ . '/lib.php';

// Keep in sync with FAQ_GROUPS and FAQ_TOWNS in src/lib/faq.ts.
const BRIDGE_FAQ_GROUPS = [
    'company', 'home-additions', 'detached-garages', 'covered-porches', 'commercial', 'decks',
    'kitchens', 'bathrooms', 'basements', 'outdoor-living',
];
const BRIDGE_FAQ_TOWNS = [
    'peachtree-city', 'tyrone', 'newnan', 'senoia', 'fayetteville', 'brooks', 'grantville',
];

function bridge_faqs_ensure_table(mysqli $db): void
{
    $db->query(
        'CREATE TABLE IF NOT EXISTS pfeifer_faqs (
            id INT AUTO_INCREMENT PRIMARY KEY,
            faq_group VARCHAR(40) NOT NULL,
            question VARCHAR(300) NOT NULL,
            answer TEXT NOT NULL,
            link_href VARCHAR(300) NOT NULL DEFAULT \'\',
            link_label VARCHAR(120) NOT NULL DEFAULT \'\',
            towns VARCHAR(200) NOT NULL DEFAULT \'\',
            on_home TINYINT NOT NULL DEFAULT 0,
            show_all TINYINT NOT NULL DEFAULT 0,
            published TINYINT NOT NULL DEFAULT 1,
            sort_order INT NOT NULL DEFAULT 0,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            updated_by VARCHAR(190) NOT NULL DEFAULT \'\'
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci'
    );
    $db->query('CREATE TABLE IF NOT EXISTS pfeifer_faq_seed (id INT PRIMARY KEY) ENGINE=InnoDB');
}

/** Import the starting list once, so deleting every FAQ stays deleted. */
function bridge_faqs_seed(mysqli $db): void
{
    bridge_faqs_seed_batch($db, 1, static fn (array $faq): bool => $faq['group'] !== 'outdoor-living');
    // Added later, so sites that already imported batch 1 still receive these.
    bridge_faqs_seed_batch($db, 2, static fn (array $faq): bool => $faq['group'] === 'outdoor-living');
}

function bridge_faqs_seed_batch(mysqli $db, int $batch, callable $wanted): void
{
    $done = $db->query('SELECT id FROM pfeifer_faq_seed WHERE id = ' . $batch);
    if ($done && $done->num_rows > 0) {
        return;
    }
    $file = __DIR__ . '/faqs-seed.json';
    $seed = is_file($file) ? json_decode((string) file_get_contents($file), true) : null;
    $seed = is_array($seed) ? array_filter($seed, $wanted) : [];
    if (!$seed) {
        return;
    }
    $db->begin_transaction();
    // The primary key makes a second simultaneous first visit do nothing.
    $db->query('INSERT IGNORE INTO pfeifer_faq_seed (id) VALUES (' . $batch . ')');
    if ($db->affected_rows === 1) {
        foreach ($seed as $faq) {
            bridge_faqs_insert($db, $faq, (int) $faq['sortOrder'], 'import');
        }
    }
    $db->commit();
}

function bridge_faqs_insert(mysqli $db, array $faq, int $sort, string $by): void
{
    $towns = implode(',', $faq['towns']);
    $home = $faq['onHome'] ? 1 : 0;
    $showAll = ($faq['showAll'] ?? false) ? 1 : 0;
    $published = $faq['published'] ? 1 : 0;
    $stmt = $db->prepare(
        'INSERT INTO pfeifer_faqs
            (faq_group, question, answer, link_href, link_label, towns, on_home, show_all, published, sort_order, updated_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $stmt->bind_param(
        'ssssssiiiis',
        $faq['group'],
        $faq['question'],
        $faq['answer'],
        $faq['linkHref'],
        $faq['linkLabel'],
        $towns,
        $home,
        $showAll,
        $published,
        $sort,
        $by
    );
    $stmt->execute();
    $stmt->close();
}

function bridge_faqs_list(mysqli $db, bool $publishedOnly): array
{
    $where = $publishedOnly ? 'WHERE published = 1' : '';
    $res = $db->query("SELECT * FROM pfeifer_faqs $where ORDER BY faq_group, sort_order, id");
    if (!$res) {
        throw new RuntimeException('Could not read FAQs.');
    }
    $rows = [];
    while ($row = $res->fetch_assoc()) {
        $rows[] = [
            'id' => (int) $row['id'],
            'group' => (string) $row['faq_group'],
            'question' => (string) $row['question'],
            'answer' => (string) $row['answer'],
            'linkHref' => (string) $row['link_href'],
            'linkLabel' => (string) $row['link_label'],
            'towns' => $row['towns'] !== '' ? explode(',', (string) $row['towns']) : [],
            'onHome' => (int) $row['on_home'] === 1,
            'showAll' => (int) $row['show_all'] === 1,
            'published' => (int) $row['published'] === 1,
            'sortOrder' => (int) $row['sort_order'],
        ];
    }
    return $rows;
}

function bridge_faqs_length(string $value): int
{
    return function_exists('mb_strlen') ? mb_strlen($value) : strlen($value);
}

/** Returns the cleaned FAQ, or an error message. */
function bridge_faqs_clean(array $in): array|string
{
    $text = static fn (string $key): string => is_string($in[$key] ?? null) ? trim($in[$key]) : '';
    $faq = [
        'group' => $text('group'),
        'question' => $text('question'),
        'answer' => $text('answer'),
        'linkHref' => $text('linkHref'),
        'linkLabel' => $text('linkLabel'),
        'towns' => array_values(array_intersect(BRIDGE_FAQ_TOWNS, is_array($in['towns'] ?? null) ? $in['towns'] : [])),
        'onHome' => ($in['onHome'] ?? false) === true,
        'showAll' => ($in['showAll'] ?? false) === true,
        'published' => ($in['published'] ?? false) === true,
    ];
    if (!in_array($faq['group'], BRIDGE_FAQ_GROUPS, true)) {
        return 'Pick Company or a service.';
    }
    if ($faq['question'] === '' || $faq['answer'] === '') {
        return 'Enter both a question and an answer.';
    }
    if (bridge_faqs_length($faq['question']) > 300 || bridge_faqs_length($faq['answer']) > 3000) {
        return 'The question or answer is too long.';
    }
    if ($faq['linkHref'] !== '' && !preg_match('#^/(?!/)#', $faq['linkHref'])) {
        return 'Links must start with /';
    }
    if (bridge_faqs_length($faq['linkHref']) > 300 || bridge_faqs_length($faq['linkLabel']) > 120) {
        return 'The link is too long.';
    }
    return $faq;
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$all = ($_GET['all'] ?? '') === '1';

if ($method !== 'GET' && $method !== 'POST') {
    bridge_json(['ok' => false, 'error' => 'Use GET or POST.'], 405);
}

$user = null;
if ($method === 'POST' || $all) {
    $user = bridge_require_user();
}
$body = null;
if ($method === 'POST') {
    bridge_require_request_protection();
    $raw = file_get_contents('php://input');
    $body = is_string($raw) ? json_decode($raw, true) : null;
    if (!is_array($body)) {
        bridge_json(['ok' => false, 'error' => 'Send JSON.'], 400);
    }
}

try {
    $db = bridge_db();
    bridge_faqs_ensure_table($db);
    bridge_faqs_seed($db);

    if ($method === 'GET') {
        bridge_json(['ok' => true, 'faqs' => bridge_faqs_list($db, !$all)]);
    }

    $action = (string) ($body['action'] ?? '');
    if ($action === 'delete') {
        $id = (int) ($body['id'] ?? 0);
        $stmt = $db->prepare('DELETE FROM pfeifer_faqs WHERE id = ?');
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $stmt->close();
    } elseif ($action === 'reorder') {
        $stmt = $db->prepare('UPDATE pfeifer_faqs SET sort_order = ? WHERE id = ?');
        foreach (array_values(is_array($body['ids'] ?? null) ? $body['ids'] : []) as $index => $value) {
            $sort = $index + 1;
            $id = (int) $value;
            $stmt->bind_param('ii', $sort, $id);
            $stmt->execute();
        }
        $stmt->close();
    } elseif ($action === 'save') {
        $faq = bridge_faqs_clean(is_array($body['faq'] ?? null) ? $body['faq'] : []);
        if (is_string($faq)) {
            bridge_json(['ok' => false, 'error' => $faq], 400);
        }
        $stmt = $db->prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM pfeifer_faqs WHERE faq_group = ?');
        $stmt->bind_param('s', $faq['group']);
        $stmt->execute();
        $end = (int) $stmt->get_result()->fetch_assoc()['n'];
        $stmt->close();
        $id = (int) ($body['faq']['id'] ?? 0);
        if ($id > 0) {
            $towns = implode(',', $faq['towns']);
            $home = $faq['onHome'] ? 1 : 0;
            $showAll = $faq['showAll'] ? 1 : 0;
            $published = $faq['published'] ? 1 : 0;
            // sort_order is assigned first so it still compares the old group.
            $stmt = $db->prepare(
                'UPDATE pfeifer_faqs SET
                    sort_order = IF(faq_group = ?, sort_order, ?),
                    faq_group = ?, question = ?, answer = ?, link_href = ?, link_label = ?,
                    towns = ?, on_home = ?, show_all = ?, published = ?, updated_by = ?
                 WHERE id = ?'
            );
            $stmt->bind_param(
                'sissssssiiisi',
                $faq['group'],
                $end,
                $faq['group'],
                $faq['question'],
                $faq['answer'],
                $faq['linkHref'],
                $faq['linkLabel'],
                $towns,
                $home,
                $showAll,
                $published,
                $user['email'],
                $id
            );
            $stmt->execute();
            $stmt->close();
        } else {
            bridge_faqs_insert($db, $faq, $end, $user['email']);
        }
    } else {
        bridge_json(['ok' => false, 'error' => 'Unknown action.'], 400);
    }

    bridge_json(['ok' => true, 'faqs' => bridge_faqs_list($db, false)]);
} catch (Throwable $e) {
    bridge_log($e);
    bridge_json(['ok' => false, 'error' => 'Could not reach the FAQ database.'], 503);
}
