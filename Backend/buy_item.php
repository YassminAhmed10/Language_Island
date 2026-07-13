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

// Check database connection
if (!isset($connection) || $connection->connect_error) {
    echo json_encode([
        'success' => false, 
        'message' => 'Database connection failed: ' . ($connection->connect_error ?? 'Unknown error')
    ]);
    exit;
}

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false, 
        'message' => 'Please log in to buy items'
    ]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Get and decode JSON input
$raw_data = file_get_contents('php://input');
$data = json_decode($raw_data, true);

if (!$data || empty($data['item'])) {
    echo json_encode([
        'success' => false, 
        'message' => 'Item name is required'
    ]);
    exit;
}

$item_name = trim($data['item']);

// 1. Get item ID and price using prepared statement
$item_stmt = $connection->prepare("SELECT id, price, item_name FROM shop_items WHERE item_name = ?");
if (!$item_stmt) {
    echo json_encode([
        'success' => false, 
        'message' => 'Database error: ' . $connection->error
    ]);
    exit;
}

$item_stmt->bind_param("s", $item_name);
$item_stmt->execute();
$item_result = $item_stmt->get_result();
$item = $item_result->fetch_assoc();
$item_stmt->close();

if (!$item) {
    echo json_encode([
        'success' => false, 
        'message' => 'Item not found'
    ]);
    $connection->close();
    exit;
}

// 2. Check if user already owns this item
$check_own_stmt = $connection->prepare("SELECT id FROM user_inventory WHERE user_id = ? AND item_id = ?");
$check_own_stmt->bind_param("ii", $user_id, $item['id']);
$check_own_stmt->execute();
$own_result = $check_own_stmt->get_result();

if ($own_result->num_rows > 0) {
    echo json_encode([
        'success' => false, 
        'message' => 'You already own this item'
    ]);
    $check_own_stmt->close();
    $connection->close();
    exit;
}
$check_own_stmt->close();

// 3. Check if user has enough star shells
$user_stmt = $connection->prepare("SELECT star_shells FROM users WHERE id = ?");
$user_stmt->bind_param("i", $user_id);
$user_stmt->execute();
$user_result = $user_stmt->get_result()->fetch_assoc();
$user_stmt->close();

if (!$user_result) {
    echo json_encode([
        'success' => false, 
        'message' => 'User not found'
    ]);
    $connection->close();
    exit;
}

if ($user_result['star_shells'] < $item['price']) {
    echo json_encode([
        'success' => false, 
        'message' => 'Not enough star shells! You need ' . $item['price'] . ' shells.'
    ]);
    $connection->close();
    exit;
}

// 4. Begin transaction and process purchase
$connection->begin_transaction();

try {
    // Deduct star shells
    $update_user = $connection->prepare("UPDATE users SET star_shells = star_shells - ? WHERE id = ? AND star_shells >= ?");
    $update_user->bind_param("iii", $item['price'], $user_id, $item['price']);
    $update_user->execute();

    if ($update_user->affected_rows > 0) {
        // Insert into inventory
        $insert_inv = $connection->prepare("INSERT INTO user_inventory (user_id, item_id) VALUES (?, ?)");
        $insert_inv->bind_param("ii", $user_id, $item['id']);
        $insert_inv->execute();
        
        $connection->commit();
        
        // Get updated shell count
        $new_shells = $user_result['star_shells'] - $item['price'];
        
        echo json_encode([
            'success' => true,
            'message' => 'You successfully purchased ' . $item['item_name'] . '!',
            'item_name' => $item['item_name'],
            'remaining_shells' => $new_shells
        ]);
    } else {
        $connection->rollback();
        echo json_encode([
            'success' => false, 
            'message' => 'Not enough star shells to complete this purchase.'
        ]);
    }
    
    $update_user->close();
    $insert_inv->close();
    
} catch (Exception $e) {
    $connection->rollback();
    echo json_encode([
        'success' => false, 
        'message' => 'Transaction failed: ' . $e->getMessage()
    ]);
}

$connection->close();
?>