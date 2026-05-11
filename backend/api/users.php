<?php
/*
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
*/

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . "/../config/db.php";
define('SANDBOX_ROOT', __DIR__ . '/../sandbox');
$method = $_SERVER["REQUEST_METHOD"];

function deleteDirectory($dir) {
    if (!is_dir($dir)) return;
    $items = @scandir($dir);
    if ($items === false) return;
    foreach ($items as $item) {
        if ($item === '.' || $item === '..') continue;
        $path = $dir . DIRECTORY_SEPARATOR . $item;
        if (is_dir($path)) {
            deleteDirectory($path);
        } else {
            @unlink($path);
        }
    }
    @rmdir($dir);
}

try {
    switch ($method) {

        case "GET":

            if (isset($_GET["nom"])) {
                $stmt = $pdo->prepare("SELECT * FROM users WHERE nom = :nom");
                $stmt->execute(["nom" => $_GET["nom"]]);
                $user = $stmt->fetch();

                if (!$user) {
                    responseJson(false, null, "Utilisateur introuvable", 404);
                }

                $userDir = SANDBOX_ROOT . '/user_' . $user['id'];
                if (!is_dir($userDir)) {
                    if (!mkdir($userDir, 0777, true)) {
                        responseJson(false, null, "Impossible de créer le dossier utilisateur", 500);
                    }
                }

                responseJson(true, $user);
            }

            // Stats complètes pour la vue admin
            if (isset($_GET["stats"])) {
                $stmt = $pdo->query("SELECT id, nom, enseignant, created_at FROM users ORDER BY id ASC");
                $users = $stmt->fetchAll();

                $stmt = $pdo->query("
                    SELECT ug.id_user, g.nom AS group_nom
                    FROM users_groups ug
                    JOIN `groups` g ON g.id = ug.id_group
                ");
                $memberships = $stmt->fetchAll();

                $groupsByUser = [];
                foreach ($memberships as $m) {
                    $groupsByUser[$m['id_user']][] = $m['group_nom'];
                }

                $result = [];
                foreach ($users as $user) {
                    $sandboxDir = SANDBOX_ROOT . '/user_' . $user['id'];
                    $fileCount   = 0;
                    $storageBytes = 0;

                    if (is_dir($sandboxDir)) {
                        $iter = new RecursiveIteratorIterator(
                            new RecursiveDirectoryIterator($sandboxDir, RecursiveDirectoryIterator::SKIP_DOTS)
                        );
                        foreach ($iter as $file) {
                            if ($file->isFile() && substr($file->getFilename(), -5) !== '.meta') {
                                $fileCount++;
                                $storageBytes += $file->getSize();
                            }
                        }
                    }

                    $result[] = [
                        'id'            => $user['id'],
                        'nom'           => $user['nom'],
                        'enseignant'    => $user['enseignant'],
                        'created_at'    => $user['created_at'],
                        'groupes'       => $groupsByUser[$user['id']] ?? [],
                        'nb_fichiers'   => $fileCount,
                        'taille_octets' => $storageBytes,
                    ];
                }

                responseJson(true, $result);
            }

            $stmt = $pdo->query("SELECT * FROM users ORDER BY id ASC");
            responseJson(true, $stmt->fetchAll());
            break;

        case "POST":
            $data = getJsonInput();

            if (!isset($data["nom"], $data["enseignant"])) {
                responseJson(false, null, "Champs requis : nom, enseignant", 400);
            }

            $stmt = $pdo->prepare("INSERT INTO users (nom, enseignant) VALUES (:nom, :enseignant)");
            $stmt->execute([
                "nom"        => $data["nom"],
                "enseignant" => $data["enseignant"]
            ]);

            responseJson(true, [
                "message" => "Utilisateur créé",
                "id"      => $pdo->lastInsertId()
            ], null, 201);
            break;

        case "PUT":
            $data = getJsonInput();

            if (!isset($data["id"])) {
                responseJson(false, null, "Champ requis : id", 400);
            }

            // Mise à jour du rôle uniquement
            if (isset($data["enseignant"]) && !isset($data["nom"])) {
                $stmt = $pdo->prepare("UPDATE users SET enseignant = :enseignant WHERE id = :id");
                $stmt->execute(["id" => $data["id"], "enseignant" => $data["enseignant"]]);
                responseJson(true, ["message" => "Rôle mis à jour"]);
            }

            if (!isset($data["nom"], $data["enseignant"])) {
                responseJson(false, null, "Champs requis : nom, enseignant", 400);
            }

            $stmt = $pdo->prepare("UPDATE users SET nom = :nom, enseignant = :enseignant WHERE id = :id");
            $stmt->execute([
                "id"         => $data["id"],
                "nom"        => $data["nom"],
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

            $purgeOnly = !empty($data["purge_only"]);

            // Suppression des appartenances aux groupes
            $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_user = :id");
            $stmt->execute(["id" => $data["id"]]);

            // Suppression du sandbox (fichiers et dossiers)
            deleteDirectory(SANDBOX_ROOT . '/user_' . $data["id"]);

            if ($purgeOnly) {
                responseJson(true, ["message" => "Utilisateur purgé"]);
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
