<?php
require "config/db.php";

$stmt = $pdo->query("SHOW TABLES");
echo json_encode($stmt->fetchAll());