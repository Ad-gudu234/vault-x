<?php
header('Content-Type: application/json');
include 'db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method not allowed"]);
    exit;
}

$code = preg_replace('/\D/', '', $_POST['code'] ?? '');
$note = trim($_POST['note'] ?? '');

if (strlen($code) !== 4) {
    echo json_encode(["status" => "error", "message" => "Invalid session key"]);
    exit;
}

if ($note === '' && empty($_FILES['file']['name'])) {
    echo json_encode(["status" => "error", "message" => "Add a note or attach a file"]);
    exit;
}

// Cap note length to prevent abuse
if (mb_strlen($note) > 20000) {
    echo json_encode(["status" => "error", "message" => "Message too long"]);
    exit;
}

$fileName = null;
$ipAddress = $_SERVER['REMOTE_ADDR'] ?? '';

if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
    $maxBytes = 25 * 1024 * 1024; // 25 MB
    if ($_FILES['file']['size'] > $maxBytes) {
        echo json_encode(["status" => "error", "message" => "File exceeds 25MB limit"]);
        exit;
    }

    $blockedExt = ['php', 'php3', 'php4', 'php5', 'phtml', 'phar', 'exe', 'sh', 'cgi', 'htaccess'];
    $origName = basename($_FILES['file']['name']);
    $ext = strtolower(pathinfo($origName, PATHINFO_EXTENSION));
    if (in_array($ext, $blockedExt, true)) {
        echo json_encode(["status" => "error", "message" => "This file type isn't allowed"]);
        exit;
    }

    $safeName = preg_replace('/[^A-Za-z0-9._-]/', '_', $origName);
    $fileName = time() . '_' . $safeName;
    $uploadDir = __DIR__ . '/uploads/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    $uploadPath = $uploadDir . $fileName;

    if (!move_uploaded_file($_FILES['file']['tmp_name'], $uploadPath)) {
        echo json_encode(["status" => "error", "message" => "File upload failed"]);
        exit;
    }
}

$stmt = $conn->prepare(
    "INSERT INTO rooms (room_code, note, file_name, ip_address) VALUES (?, ?, ?, ?)"
);
$stmt->bind_param("ssss", $code, $note, $fileName, $ipAddress);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => "Could not create session"]);
}

$stmt->close();
$conn->close();
?>
