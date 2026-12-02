<?php
declare(strict_types=1);

header('Cache-Control: no-store');
header('Content-Type: application/json; charset=UTF-8');

function finish(int $status): void
{
    http_response_code($status);
    echo json_encode(['sent' => $status === 200]);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    finish(405);
}

if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 8192) {
    finish(413);
}

$limits = ['name' => 150, 'company' => 150, 'role' => 150, 'email' => 254, 'phone' => 60, 'platform' => 100];
$values = [];

foreach ($limits as $key => $limit) {
    $value = $_POST[$key] ?? '';
    if (!is_string($value) || strlen($value) > $limit || preg_match('/[\\x00-\\x1F\\x7F]/', $value)) {
        finish(400);
    }
    $values[$key] = trim($value);
}

if ($values['name'] === '' || $values['company'] === '' || $values['role'] === ''
    || !filter_var($values['email'], FILTER_VALIDATE_EMAIL)) {
    finish(400);
}

$recipient = getenv('RETALYT_CONTACT_RECIPIENT');
$sender = getenv('RETALYT_CONTACT_SENDER');
if (!filter_var($recipient, FILTER_VALIDATE_EMAIL) || !filter_var($sender, FILTER_VALIDATE_EMAIL)) {
    finish(503);
}

$body = "Novo contato pelo site da Retalyt.\n\n";
foreach ($values as $key => $value) {
    $body .= $key . ': ' . $value . "\n";
}

$headers = "From: " . $sender . "\r\n"
    . "Reply-To: " . $values['email'] . "\r\n"
    . "Content-Type: text/plain; charset=UTF-8";

finish(@mail($recipient, 'Retalyt | Contato pelo site', $body, $headers) ? 200 : 503);
