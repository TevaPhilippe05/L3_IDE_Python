<?php

$host = "51.255.22.67";
$dbname = "db_site_algo";
$username = "venezaubde";
$password = "#PITIEZVENEZAUBDE";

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