<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if(!$input) $input = $_POST;

switch($method) {

    // Lister tous les fichiers
    case 'GET':
        $stmt = $pdo->query("SELECT f.*, fo.nom AS parent_nom 
                             FROM files f 
                             LEFT JOIN folders fo ON f.parent = fo.id");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter un fichier
    case 'POST':
        $nom = $input['nom'] ?? 'FichierTest';
        $contenu = $input['contenu'] ?? '';
        $parent = $input['parent'] ?? 0; // id du dossier parent

        try {
            $stmt = $pdo->prepare("INSERT INTO files (nom, contenu, parent) VALUES (?, ?, ?)");
            $stmt->execute([$nom, $contenu, $parent]);
            $id = $pdo->lastInsertId();

            echo json_encode([
                "success" => true,
                "id" => $id,
                "message" => "Fichier créé avec succès"
            ]);
        } catch(PDOException $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // Modifier un fichier
    case 'PUT':
        $id = $input['id'] ?? 0;
        $nom = $input['nom'] ?? '';
        $contenu = $input['contenu'] ?? '';
        $parent = $input['parent'] ?? 0;

        try {
            $stmt = $pdo->prepare("UPDATE files SET nom=?, contenu=?, parent=? WHERE id=?");
            $stmt->execute([$nom, $contenu, $parent, $id]);
            echo json_encode(["success" => true]);
        } catch(PDOException $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // Supprimer un fichier
    case 'DELETE':
        $id = $input['id'] ?? 0;

        try {
            $stmt = $pdo->prepare("DELETE FROM files WHERE id=?");
            $stmt->execute([$id]);
            echo json_encode(["success" => true]);
        } catch(PDOException $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success" => false, "error" => "Méthode non supportée"]);
}