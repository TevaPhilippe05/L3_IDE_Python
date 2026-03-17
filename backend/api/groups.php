<?php
/*
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
*/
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

            if (!isset($data["nom"], $data["cle"], $data["id_constraint"])) {
                responseJson(false, null, "Champs requis : nom, cle, id_constraint", 400);
            }

            $stmt = $pdo->prepare("INSERT INTO `groups` (nom, cle, id_constraint) VALUES (:nom, :cle, :id_constraint)");

            $stmt->execute([
                "nom" => $data["nom"],
                "cle" => $data["cle"],
                "id_constraint" => $data["id_constraint"]
            ]);

            responseJson(true, [
                "message" => "Groupe créé",
                "id" => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id"], $data["nom"], $data["cle"], $data["id_constraint"])) {
                responseJson(false, null, "Champs requis : id, nom, cle, id_constraint", 400);
            }

            $stmt = $pdo->prepare("UPDATE `groups` SET nom = :nom, cle = :cle, id_constraint = :id_constraint WHERE id = :id");

            $stmt->execute([
                "id" => $data["id"],
                "nom" => $data["nom"],
                "cle" => $data["cle"],
                "id_constraint" => $data["id_constraint"]
            ]);

            responseJson(true, ["message" => "Groupe mis à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id"])) {
                responseJson(false, null, "Champ requis : id", 400);
            }

            $id = $data["id"];

            // Vérifier si le groupe existe
            $stmt = $pdo->prepare("SELECT id FROM `groups` WHERE id = :id");
            $stmt->execute(["id" => $id]);

            if (!$stmt->fetch()) {
                responseJson(false, null, "Groupe introuvable", 404);
            }

            // Supprimer les relations dans users_groups
            $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_group = :id");
            $stmt->execute(["id" => $id]);

            // Supprimer le groupe
            $stmt = $pdo->prepare("DELETE FROM `groups` WHERE id = :id");
            $stmt->execute(["id" => $id]);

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
