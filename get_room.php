<?php
header('Content-Type: application/json');
include 'db.php';

$code = preg_replace('/\D/', '', $_GET['code'] ?? '');

if (strlen($code) !== 4) {
    echo json_encode(["status" => "error", "message" => "Invalid session key"]);
    exit;
}

$stmt = $conn->prepare(
    "SELECT note, file_name, created_at FROM rooms WHERE room_code = ? ORDER BY created_at DESC LIMIT 1"
);
$stmt->bind_param("s", $code);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();

    $createdAt = strtotime($row['created_at']);
    $diffMinutes = (time() - $createdAt) / 60;

    if ($diffMinutes > 15) {
        echo json_encode(["status" => "error", "message" => "This session has expired (15 min limit)"]);
    } else {
        echo json_encode([
            "status"   => "success",
            "note"     => $row['note'],
            "file_name" => $row['file_name'],
            "file_url" => $row['file_name'] ? "uploads/" . rawurlencode($row['file_name']) : null,
        ]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "Room not found"]);
}

$stmt->close();
$conn->close();
?>
