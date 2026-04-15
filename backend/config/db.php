<?php
header('Content-Type: application/json; charset=utf-8');

$env = parse_ini_file(__DIR__ . "/../../.env");

// $host     = $env['DB_HOST'];
// $dbname   = $env['DB_NAME'];
// $username = $env['DB_USER'];
// $password = $env['DB_PASS'];


$host     = "localhost";
$dbname = "db_site_algo";
$username = "root";
$password = "";

$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
];

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        $options
    );
} catch (PDOException $e) {
    http_response_code(500);
    die(json_encode([
        "success" => false,
        "data" => null,
        "error" => $e->getMessage()
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT));
}

function getJsonInput()
{
    $data = json_decode(file_get_contents("php://input"), true);
    return is_array($data) ? $data : [];
}

function responseJson($success, $data = null, $error = null, $code = 200)
{
    http_response_code($code);
    echo json_encode([
        "success" => $success,
        "data" => $data,
        "error" => $error
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}
