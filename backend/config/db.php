<?php

$env = parse_ini_file(__DIR__ . "/../../.env");

$host     = $env['DB_HOST'];
$dbname   = $env['DB_NAME'];
$username = $env['DB_USER'];
$password = $env['DB_PASS'];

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
    die(json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]));
}