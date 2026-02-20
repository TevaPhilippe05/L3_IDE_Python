<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) $input = $_POST;

// Fonction pour supprimer un dossier et tout ce qu'il contient
function deleteFolderCascade($pdo, $folderId)
{
    // Supprimer tous les fichiers du dossier
    $stmt = $pdo->prepare("DELETE FROM files WHERE parent=?");
    $stmt->execute([$folderId]);

    // Récupérer tous les sous-dossiers
    $stmt = $pdo->prepare("SELECT id FROM folders WHERE parent=?");
    $stmt->execute([$folderId]);
    $subfolders = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // Supprimer récursivement les sous-dossiers
    foreach ($subfolders as $sub) {
        deleteFolderCascade($pdo, $sub['id']);
    }

    // Supprimer le dossier lui-même
    $stmt = $pdo->prepare("DELETE FROM folders WHERE id=?");
    $stmt->execute([$folderId]);
}

switch ($method) {

    // Lister tous les dossiers
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM folders");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter un dossier
    case 'POST':
        $nom = $input['nom'] ?? 'NouveauDossier';
        $parent = $input['parent'] ?? null;
        $ouvert = $input['ouvert'] ?? 0;

        try {


            $stmt = $pdo->prepare("INSERT INTO folders (nom, parent, ouvert) VALUES (?, ?, ?)");
            $stmt->execute([$nom, $parent, $ouvert]);
            echo json_encode([
                "success" => true,
                "id" => $pdo->lastInsertId(),
                "message" => "Dossier créé avec succès"
            ]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    // Modifier un dossier
    case 'PUT':
        $id = $input['id'] ?? 0;
        $nom = $input['nom'] ?? '';
        $parent = $input['parent'] ?? null;
        $ouvert = $input['ouvert'] ?? 0;

        try {
            $stmt = $pdo->prepare("UPDATE folders SET nom = ?, parent = ?, ouvert = ? WHERE id = ?");
            $stmt->execute([$nom, $parent, $ouvert, $id]);

            echo json_encode(["success" => true]);
        } catch (PDOException $e) {
            echo json_encode([
                "success" => false,
                "error" => $e->getMessage()
            ]);
        }
        break;

    // Supprimer un dossier et tout son contenu
    case 'DELETE':
        $id = $input['id'] ?? 0;

        try {
            deleteFolderCascade($pdo, $id);
            echo json_encode(["success" => true, "message" => "Dossier et son contenu supprimés"]);
        } catch (PDOException $e) {
            echo json_encode(["success" => false, "error" => $e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success" => false, "error" => "Méthode non supportée"]);
}