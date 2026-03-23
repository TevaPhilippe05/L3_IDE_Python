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
        if (isset($_GET["id_user"]) && isset($_GET["id_group"])) {
            $stmt = $pdo->prepare("
                SELECT *
                FROM users_groups
                WHERE id_user = :id_user AND id_group = :id_group
            ");
            $stmt->execute([
                "id_user" => $_GET["id_user"],
                "id_group" => $_GET["id_group"]
            ]);
            $relation = $stmt->fetch();
            if (!$relation) {
                responseJson(false, null, "Relation introuvable", 404);
            }
            responseJson(true, $relation);
        }

        // Récupère les groupes d'un utilisateur avec id_constraints
        if (isset($_GET["id_user"])) {
            $stmt = $pdo->prepare("
                SELECT 
                    ug.id_user,
                    ug.id_group,
                    g.nom AS group_nom,
                    g.id_constraint
                FROM users_groups ug
                JOIN `groups` g ON g.id = ug.id_group
                WHERE ug.id_user = :id_user
            ");
            $stmt->execute(["id_user" => $_GET["id_user"]]);
            responseJson(true, $stmt->fetchAll());
        }

        $stmt = $pdo->query("
            SELECT 
                ug.id_user,
                u.nom AS user_nom,
                ug.id_group,
                g.nom AS group_nom
            FROM users_groups ug
            JOIN users u ON u.id = ug.id_user
            JOIN `groups` g ON g.id = ug.id_group
            ORDER BY ug.id_user ASC, ug.id_group ASC
        ");
        responseJson(true, $stmt->fetchAll());
        break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["id_user"], $data["id_group"])) {
                responseJson(false, null, "Champs requis : id_user, id_group", 400);
            }

            $stmt = $pdo->prepare("
                INSERT INTO users_groups (id_user, id_group)
                VALUES (:id_user, :id_group)
            ");
            $stmt->execute([
                "id_user" => $data["id_user"],
                "id_group" => $data["id_group"]
            ]);

            responseJson(true, ["message" => "Relation créée"], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (
                !isset(
                    $data["old_id_user"],
                    $data["old_id_group"],
                    $data["new_id_user"],
                    $data["new_id_group"]
                )
            ) {
                responseJson(false, null, "Champs requis : old_id_user, old_id_group, new_id_user, new_id_group", 400);
            }

            $stmt = $pdo->prepare("
                UPDATE users_groups
                SET id_user = :new_id_user, id_group = :new_id_group
                WHERE id_user = :old_id_user AND id_group = :old_id_group
            ");
            $stmt->execute([
                "new_id_user" => $data["new_id_user"],
                "new_id_group" => $data["new_id_group"],
                "old_id_user" => $data["old_id_user"],
                "old_id_group" => $data["old_id_group"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Aucune modification ou relation introuvable", 404);
            }

            responseJson(true, ["message" => "Relation mise à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id_user"], $data["id_group"])) {
                responseJson(false, null, "Champs requis : id_user, id_group", 400);
            }

            $stmt = $pdo->prepare("
                DELETE FROM users_groups
                WHERE id_user = :id_user AND id_group = :id_group
            ");
            $stmt->execute([
                "id_user" => $data["id_user"],
                "id_group" => $data["id_group"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Relation introuvable", 404);
            }

            responseJson(true, ["message" => "Relation supprimée"]);
            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
    responseJson(false, null, $e->getMessage(), 500);
}
