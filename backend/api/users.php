<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

define('SANDBOX_ROOT', __DIR__ . '/../sandbox');

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) $input = $_POST;

// Fonction pour créer un dossier pour l'utilisateur
function createUserFolder($pdo, $nom){
    $stmt = $pdo->prepare("INSERT INTO folders (nom, parent) VALUES (?, ?)");
    $stmt->execute([$nom . "_dossier", null]);
    return $pdo->lastInsertId();
}

// Fonction pour supprimer un dossier avec tout son contenu
function deleteUserFolder($pdo, $dossierId){
    require_once "folders.php"; // utilise deleteFolderCascade()
    deleteFolderCascade($pdo, $dossierId);
}

switch($method){

    // Lister tous les utilisateurs
    case 'GET':
        if (isset($_GET['nom'])) {
            $stmt = $pdo->prepare("SELECT id, nom, enseignant FROM users WHERE nom = ?");
            $stmt->execute([$_GET['nom']]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            if ($user) {
                $userDir = SANDBOX_ROOT . '/user_' . $user['id'];
                if (!is_dir($userDir)) {
                    mkdir($userDir, 0777, true);
                }
            }
            echo json_encode($user ?: ["success" => false, "error" => "Utilisateur introuvable"]);
        } else {
            $stmt = $pdo->query("SELECT u.*, f.nom AS dossier_nom 
                                FROM users u 
                                LEFT JOIN folders f ON u.dossier = f.id");
            echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        }
        break;

    // Ajouter un utilisateur avec création automatique de dossier
    case 'POST':
        $nom = $input['nom'] ?? 'UtilisateurTest';
        $enseignant = $input['enseignant'] ?? 0;

        try {
            // Créer le dossier
            $dossierId = createUserFolder($pdo, $nom);

            // Créer l'utilisateur
            $stmt = $pdo->prepare("INSERT INTO users (nom, enseignant, dossier) VALUES (?, ?, ?)");
            $stmt->execute([$nom, $enseignant, $dossierId]);
            $userId = $pdo->lastInsertId();

            echo json_encode([
                "success" => true,
                "userId" => $userId,
                "dossierId" => $dossierId,
                "message" => "Utilisateur et dossier créés avec succès"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Modifier un utilisateur
    case 'PUT':
        $id = $input['id'] ?? 0;
        $nom = $input['nom'] ?? '';
        $enseignant = $input['enseignant'] ?? 0;

        try {
            $stmt = $pdo->prepare("UPDATE users SET nom=?, enseignant=? WHERE id=?");
            $stmt->execute([$nom, $enseignant, $id]);
            echo json_encode(["success"=>true]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Supprimer un utilisateur et tout ce qui est lié
    case 'DELETE':
        $id = $input['id'] ?? 0;

        try {
            // Récupérer le dossier
            $stmt = $pdo->prepare("SELECT dossier FROM users WHERE id=?");
            $stmt->execute([$id]);
            $row = $stmt->fetch(PDO::FETCH_ASSOC);

            if($row){
                $dossierId = $row['dossier'];

                // Supprimer les entrées users_groups
                $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_user=?");
                $stmt->execute([$id]);

                // Supprimer l'utilisateur
                $stmt = $pdo->prepare("DELETE FROM users WHERE id=?");
                $stmt->execute([$id]);

                // Supprimer le dossier et tout son contenu
                deleteUserFolder($pdo, $dossierId);
            }

            echo json_encode(["success"=>true,"message"=>"Utilisateur, ses groupes et son dossier supprimés"]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);
}
