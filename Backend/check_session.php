<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: ' . (isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '*'));
header('Access-Control-Allow-Credentials: true');

// Include database connection
require_once __DIR__ . '/dbc.php';

// Check if database connection exists
if (!isset($connection) || $connection->connect_error) {
    echo json_encode([
        'logged_in' => false,
        'error' => 'Database connection failed: ' . ($connection->connect_error ?? 'Unknown error')
    ]);
    exit;
}

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['logged_in' => false]);
    exit;
}

$userId = $_SESSION['user_id'];

// Get user data from database - INCLUDING 'created_at'
$query = "SELECT id, first_name, last_name, email, gender, star_shells, created_at FROM users WHERE id = ?";
$stmt = $connection->prepare($query);

if (!$stmt) {
    echo json_encode([
        'logged_in' => false,
        'error' => 'Database prepare failed: ' . $connection->error
    ]);
    exit;
}

$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($result && $result->num_rows > 0) {
    $user = $result->fetch_assoc();
    echo json_encode([
        'logged_in' => true,
        'user' => [
            'id' => $user['id'],
            'first_name' => $user['first_name'],
            'last_name' => $user['last_name'],
            'email' => $user['email'],
            'gender' => $user['gender'],
            'star_shells' => $user['star_shells'],
            'created_at' => $user['created_at']
        ]
    ]);
} else {
    // User not found but session exists - clear it
    session_destroy();
    echo json_encode(['logged_in' => false]);
}

$stmt->close();
$connection->close();
?>