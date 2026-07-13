<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: ' . (isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*'));
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once __DIR__ . '/dbc.php';

if (!isset($connection) || $connection->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Please log in to change your outfit']);
    exit;
}

$raw_data = file_get_contents('php://input');
$data = json_decode($raw_data, true);

if (!$data || empty($data['equipped_skin'])) {
    echo json_encode(['success' => false, 'message' => 'No skin specified']);
    exit;
}

$userId = $_SESSION['user_id'];
$skinName = trim($data['equipped_skin']);

// Always allow the default skin
if ($skinName !== 'default-catto' && $skinName !== 'default') {
    // Check if user owns this skin
    $ownQuery = "SELECT s.id FROM user_inventory ui
                 JOIN shop_items s ON ui.item_id = s.id
                 WHERE ui.user_id = ? AND s.item_name = ? AND s.item_type = 'skin'";
    $ownStmt = $connection->prepare($ownQuery);
    $ownStmt->bind_param("is", $userId, $skinName);
    $ownStmt->execute();
    $ownResult = $ownStmt->get_result();

    if ($ownResult->num_rows === 0) {
        echo json_encode(['success' => false, 'message' => 'You do not own this skin']);
        $ownStmt->close();
        $connection->close();
        exit;
    }
    $ownStmt->close();
}

// Update equipped skin
$updateQuery = "UPDATE users SET equipped_skin = ? WHERE id = ?";
$updateStmt = $connection->prepare($updateQuery);
$updateStmt->bind_param("si", $skinName, $userId);

if ($updateStmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Outfit updated!',
        'equipped_skin' => $skinName
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error: ' . $connection->error]);
}

$updateStmt->close();
$connection->close();
?>