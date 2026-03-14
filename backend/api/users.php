<?php
/*
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
*/

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

require_once __DIR__ . "/../config/db.php";
define('SANDBOX_ROOT', __DIR__ . '/../sandbox');
$method = $_SERVER["REQUEST_METHOD"];

try {
    switch ($method) {
        // case "GET":
        //     if (isset($_GET["id"])) {
        //         $stmt = $pdo->prepare("SELECT * FROM users WHERE id = :id");
        //         $stmt->execute(["id" => $_GET["id"]]);
        //         $user = $stmt->fetch();

        //         if (!$user) {
        //             responseJson(false, null, "Utilisateur introuvable", 404);
        //         }

        //         responseJson(true, $user);
        //     }

        //     $stmt = $pdo->query("SELECT * FROM users ORDER BY id ASC");
        //     responseJson(true, $stmt->fetchAll());
        //     break;

        case "GET":

       if (isset($_GET["nom"])) {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE nom = :nom");
            $stmt->execute(["nom" => $_GET["nom"]]);
            $user = $stmt->fetch();

            if (!$user) {
                responseJson(false, null, "Utilisateur introuvable", 404);
            }

            // Création du dossier avant la réponse JSON
            $userDir = SANDBOX_ROOT . '/user_' . $user['id'];
            if (!is_dir($userDir)) {
                if (!mkdir($userDir, 0777, true)) {
                    responseJson(false, null, "Impossible de créer le dossier utilisateur", 500);
                }
            }

            responseJson(true, $user);
        }

        if (isset($_GET["nom"])) {
            $stmt = $pdo->prepare("SELECT * FROM users WHERE nom = :nom");
            $stmt->execute(["nom" => $_GET["nom"]]);
            $user = $stmt->fetch();

            if (!$user) {
                responseJson(false, null, "Utilisateur introuvable", 404);
            }

            responseJson(true, $user);
        }

        $stmt = $pdo->query("SELECT * FROM users ORDER BY id ASC");
        responseJson(true, $stmt->fetchAll());
        break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["nom"], $data["enseignant"])) {
                responseJson(false, null, "Champs requis : nom, enseignant", 400);
            }

            $stmt = $pdo->prepare("
                INSERT INTO users (nom, enseignant)
                VALUES (:nom, :enseignant)
            ");
            $stmt->execute([
                "nom" => $data["nom"],
                "enseignant" => $data["enseignant"]
            ]);

            responseJson(true, [
                "message" => "Utilisateur créé",
                "id" => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id"], $data["nom"], $data["enseignant"])) {
                responseJson(false, null, "Champs requis : id, nom, enseignant", 400);
            }

            $stmt = $pdo->prepare("
                UPDATE users
                SET nom = :nom, enseignant = :enseignant
                WHERE id = :id
            ");
            $stmt->execute([
                "id" => $data["id"],
                "nom" => $data["nom"],
                "enseignant" => $data["enseignant"]
            ]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Aucune modification ou utilisateur introuvable", 404);
            }

            responseJson(true, ["message" => "Utilisateur mis à jour"]);
            break;

        case "DELETE":
            $data = getJsonInput();

            if (!isset($data["id"])) {
                responseJson(false, null, "Champ requis : id", 400);
            }

            $stmt = $pdo->prepare("DELETE FROM users WHERE id = :id");
            $stmt->execute(["id" => $data["id"]]);

            if ($stmt->rowCount() === 0) {
                responseJson(false, null, "Utilisateur introuvable", 404);
            }

            responseJson(true, ["message" => "Utilisateur supprimé"]);
            break;

        default:
            responseJson(false, null, "Méthode non autorisée", 405);
    }
} catch (PDOException $e) {
    responseJson(false, null, $e->getMessage(), 500);
}
