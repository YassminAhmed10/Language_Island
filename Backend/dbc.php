<?php
// Database connection settings
$host = "localhost";
$username = "root";
$password = "";
$database = "Catto_Language_Island";

// Create connection
$connection = new mysqli($host, $username, $password, $database);

// Check connection
if ($connection->connect_error) {
    header('Content-Type: application/json');
    echo json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $connection->connect_error
    ]);
    exit();
}

// Set UTF-8 encoding
$connection->set_charset("utf8mb4");
?>