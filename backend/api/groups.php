<?php

// ini_set('display_errors', 1);
// ini_set('display_startup_errors', 1);
// error_reporting(E_ALL);


header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . "/../config/db.php";

$method = $_SERVER["REQUEST_METHOD"];

try {
    switch ($method) {
        case "GET":
            if (isset($_GET["id"])) {
                $stmt = $pdo->prepare("SELECT * FROM `groups` WHERE id = :id");
                $stmt->execute(["id" => $_GET["id"]]);
                $group = $stmt->fetch();

                if (!$group) {
                    responseJson(false, null, "Groupe introuvable", 404);
                }

                responseJson(true, $group);
            }

            $stmt = $pdo->query("SELECT * FROM `groups` ORDER BY id ASC");
            responseJson(true, $stmt->fetchAll());
            break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["nom"], $data["cle"])) {
                responseJson(false, null, "Champs requis : nom, cle", 400);
            }

            $stmt = $pdo->prepare("
                INSERT INTO `groups` (nom, cle)
                VALUES (:nom, :cle)
            ");
            $stmt->execute([
                "nom" => $data["nom"],
                "cle" => $data["cle"]
            ]);

            responseJson(true, [
                "message" => "Groupe créé",
                "id" => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id"], $data["nom"], $data["cle"])) {
                responseJson(false, null, "Champs requis : id, nom, cle", 400);
            }

            $stmt = $pdo->prepare("
                UPDATE `groups`
                SET nom = :nom, cle = :cle
                WHERE id = :id
            ");
            $stmt->execute([
                "id" => $data["id"],
                "nom" => $data["nom"],
                "cle" => $data["cle"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Aucune modification ou groupe introuvable", 404);
            }

            responseJson(true, ["message" => "Groupe mis à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id"])) {
                responseJson(false, null, "Champ requis : id", 400);
            }

            // Supprimer les memberships
            $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_group = :id");
            $stmt->execute(["id" => $data["id"]]);

            // Supprimer le groupe
            $stmt = $pdo->prepare("DELETE FROM `groups` WHERE id = :id");
            $stmt->execute(["id" => $data["id"]]);


            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Groupe introuvable", 404);
            }

            responseJson(true, ["message" => "Groupe supprimé"]);
            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
    responseJson(false, null, $e->getMessage(), 500);
}
