<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
http_response_code(200);
exit();
}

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
            if (isset($_GET["id_constraint"])) {
                $stmt = $pdo->prepare("SELECT * FROM constraints WHERE id_constraint = :id");
                $stmt->execute(["id" => $_GET["id_constraint"]]);
                $constraint = $stmt->fetch();

                if (!$constraint) {
                    responseJson(false, null, "Contrainte introuvable", 404);
                }
responseJson(true, $constraint);
            }

            $stmt = $pdo->query("SELECT * FROM constraints ORDER BY id_constraint ASC");
            responseJson(true, $stmt->fetchAll());
            break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["lvl_constraint"], $data["nom_constraint"])) {
                responseJson(false, null, "Champs requis : lvl_constraint, nom_constraint", 400);
            }

            $stmt = $pdo->prepare("INSERT INTO constraints (lvl_constraint, nom_constraint) VALUES (:lvl_constraint, :nom_constraint) ");

            $stmt->execute([
                "lvl_constraint" => $data["lvl_constraint"],
                "nom_constraint" => $data["nom_constraint"]
            ]);

            responseJson(true, [
                "message" => "Contrainte créée",
                "id" => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id_constraint"], $data["lvl_constraint"], $data["nom_constraint"])) {
                responseJson(false, null, "Champs requis : id_constraint, lvl_constraint, nom_constraint", 400);
            }

            $stmt = $pdo->prepare("UPDATE constraints SET lvl_constraint = :lvl_constraint, nom_constraint = :nom_constraint WHERE id_constraint = :id ");

            $stmt->execute([
                "id" => $data["id_constraint"],
                "lvl_constraint" => $data["lvl_constraint"],
                "nom_constraint" => $data["nom_constraint"]
            ]);

            responseJson(true, ["message" => "Contrainte mise à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id_constraint"])) {
                responseJson(false, null, "Champ requis : id_constraint", 400);
            }

            $stmt = $pdo->prepare("UPDATE `groups` SET id_constraint = NULL WHERE id_constraint = :id_constraint");
            $stmt->execute(["id_constraint" => $data["id_constraint"]]);

            $stmt = $pdo->prepare("DELETE FROM constraints WHERE id_constraint = :id_constraint");
            $stmt->execute([
                "id_constraint" => $data["id_constraint"]
            ]);
            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Contrainte introuvable", 404);
            }

            responseJson(true, [
                "message" => "Contrainte supprimée"
            ]);

            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
responseJson(false, null, $e->getMessage(), 500);
}