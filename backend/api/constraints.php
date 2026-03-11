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
            if (isset($_GET["id_group"])) {
                $stmt = $pdo->prepare("SELECT * FROM constraints WHERE id_group = :id_group");
                $stmt->execute(["id_group" => $_GET["id_group"]]);
                $constraint = $stmt->fetch();

                if (!$constraint) {
                    responseJson(false, null, "Contrainte introuvable", 404);
                }

                responseJson(true, $constraint);
            }

            $stmt = $pdo->query("SELECT * FROM constraints ORDER BY id_group ASC");
            responseJson(true, $stmt->fetchAll());
            break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["id_group"], $data["lvl_constraint"])) {
                responseJson(false, null, "Champs requis : id_group, lvl_constraint", 400);
            }

            $stmt = $pdo->prepare("
                INSERT INTO constraints (id_group, lvl_constraint)
                VALUES (:id_group, :lvl_constraint)
            ");
            $stmt->execute([
                "id_group" => $data["id_group"],
                "lvl_constraint" => $data["lvl_constraint"]
            ]);

            responseJson(true, ["message" => "Contrainte créée"], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id_group"], $data["lvl_constraint"])) {
                responseJson(false, null, "Champs requis : id_group, lvl_constraint", 400);
            }

            $stmt = $pdo->prepare("
                UPDATE constraints
                SET lvl_constraint = :lvl_constraint
                WHERE id_group = :id_group
            ");
            $stmt->execute([
                "id_group" => $data["id_group"],
                "lvl_constraint" => $data["lvl_constraint"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Aucune modification ou contrainte introuvable", 404);
            }

            responseJson(true, ["message" => "Contrainte mise à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id_group"])) {
                responseJson(false, null, "Champ requis : id_group", 400);
            }

            $stmt = $pdo->prepare("DELETE FROM constraints WHERE id_group = :id_group");
            $stmt->execute([
                "id_group" => $data["id_group"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Contrainte introuvable", 404);
            }

            responseJson(true, ["message" => "Contrainte supprimée"]);
            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
    responseJson(false, null, $e->getMessage(), 500);
}
