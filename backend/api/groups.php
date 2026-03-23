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
                responseJson(false, null, "Champs requis : nom", 400);
            }

            $stmt = $pdo->prepare("INSERT INTO `groups` (nom, cle, id_constraint) VALUES (:nom, :cle, :id_constraint)");

            $stmt->execute([
                "nom" => $data["nom"],
                "cle" => $data["cle"],
                "id_constraint" => $data["id_constraint"] ?? NULL
            ]);

            responseJson(true, [
                "message" => "Groupe créé",
                "id" => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();
            if (!isset($data["id"])) {
                responseJson(false, null, "Champ requis : id", 400);
            }

            // Assignation contrainte seulement
            if (isset($data["id_constraint"]) && !isset($data["nom"])) {
                $stmt = $pdo->prepare("UPDATE `groups` SET id_constraint = :id_constraint WHERE id = :id");
                $stmt->execute([
                    "id" => $data["id"],
                    "id_constraint" => $data["id_constraint"] ?: null
                ]);
                responseJson(true, ["message" => "Contrainte assignée"]);
            }

            // Mise à jour complète
            if (!isset($data["nom"], $data["cle"])) {
                responseJson(false, null, "Champs requis : nom, cle", 400);
            }
            $stmt = $pdo->prepare("UPDATE `groups` SET nom = :nom, cle = :cle, id_constraint = :id_constraint WHERE id = :id");
            $stmt->execute([
                "id" => $data["id"],
                "nom" => $data["nom"],
                "cle" => $data["cle"],
                "id_constraint" => $data["id_constraint"] ?? null
            ]);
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

            responseJson(true, [
                "message" => "Groupe supprimé"
            ]);

            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
    responseJson(false, null, $e->getMessage(), 500);
}