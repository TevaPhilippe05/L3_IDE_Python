<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if(!$input) $input = $_POST;

switch($method){

    // Lister tous les liens ou ceux d'un utilisateur
    case 'GET':
        if(isset($_GET['id_user'])){
            $stmt = $pdo->prepare("SELECT ug.*, u.nom AS user_nom, g.nom AS group_nom 
                                   FROM users_groups ug
                                   JOIN users u ON ug.id_user = u.id
                                   JOIN groups g ON ug.id_group = g.id
                                   WHERE ug.id_user = ?");
            $stmt->execute([$_GET['id_user']]);
        } else {
            $stmt = $pdo->query("SELECT ug.*, u.nom AS user_nom, g.nom AS group_nom 
                                 FROM users_groups ug
                                 JOIN users u ON ug.id_user = u.id
                                 JOIN groups g ON ug.id_group = g.id");
        }
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter un utilisateur à un groupe
    case 'POST':
        $id_user = $input['id_user'] ?? 0;
        $id_group = $input['id_group'] ?? 0;

        try {
            $stmt = $pdo->prepare("INSERT INTO users_groups (id_user, id_group) VALUES (?, ?)");
            $stmt->execute([$id_user, $id_group]);
            echo json_encode([
                "success"=>true,
                "message"=>"Utilisateur ajouté au groupe"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Supprimer un utilisateur d'un groupe
    case 'DELETE':
        $id_user = $input['id_user'] ?? 0;
        $id_group = $input['id_group'] ?? 0;

        try {
            $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_user=? AND id_group=?");
            $stmt->execute([$id_user, $id_group]);
            echo json_encode([
                "success"=>true,
                "message"=>"Utilisateur retiré du groupe"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);
}