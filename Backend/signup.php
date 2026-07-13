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
    echo json_encode([
        'success' => false, 
        'message' => 'Database connection failed: ' . ($connection->connect_error ?? 'Unknown error')
    ]);
    exit;
}

$raw_data = file_get_contents('php://input');
$data = json_decode($raw_data, true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'No data received']);
    exit;
}

$firstName = trim($data['first_name'] ?? '');
$lastName = trim($data['last_name'] ?? '');
$email = trim($data['email'] ?? '');
$password = $data['password'] ?? '';
$dob = $data['dob'] ?? null;
$gender = $data['gender'] ?? 'prefer-not';

// Validate required fields
if (empty($firstName) || empty($lastName) || empty($email) || empty($password)) {
    echo json_encode(['success' => false, 'message' => 'All required fields must be filled']);
    exit;
}

// Validate email format
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'message' => 'Invalid email format']);
    exit;
}

// Validate password length
if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters']);
    exit;
}

// Check if email already exists
$checkQuery = "SELECT id FROM users WHERE email = ?";
$checkStmt = $connection->prepare($checkQuery);
$checkStmt->bind_param("s", $email);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();

if ($checkResult->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'A user with this email already exists']);
    $checkStmt->close();
    $connection->close();
    exit;
}
$checkStmt->close();

// Hash password
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Insert new user - 'created_at' will be auto-set by MySQL
$insertQuery = "INSERT INTO users (first_name, last_name, email, password_hash, dob, gender) 
                VALUES (?, ?, ?, ?, ?, ?)";
$insertStmt = $connection->prepare($insertQuery);
$insertStmt->bind_param("ssssss", $firstName, $lastName, $email, $passwordHash, $dob, $gender);

if ($insertStmt->execute()) {
    $userId = $connection->insert_id;
    
    // Create session
    $_SESSION['user_id'] = $userId;
    $_SESSION['first_name'] = $firstName;
    $_SESSION['email'] = $email;
    
    echo json_encode([
        'success' => true,
        'user_id' => $userId,
        'message' => 'Account created successfully!',
        'star_shells' => 0
    ]);
} else {
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $connection->error
    ]);
}

$insertStmt->close();
$connection->close();
?>