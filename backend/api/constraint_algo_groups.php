<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if(!$input) $input = $_POST;

switch($method){

    // Lister tous les liens ou ceux d'un groupe
    case 'GET':
        if(isset($_GET['id_group'])){
            $stmt = $pdo->prepare("SELECT cag.*, c.nom AS constraint_nom, g.nom AS group_nom 
                                   FROM constraint_algo_groups cag
                                   JOIN constraint_algo c ON cag.id_constraint = c.id
                                   JOIN groups g ON cag.id_group = g.id
                                   WHERE cag.id_group = ?");
            $stmt->execute([$_GET['id_group']]);
        } else {
            $stmt = $pdo->query("SELECT cag.*, c.nom AS constraint_nom, g.nom AS group_nom 
                                 FROM constraint_algo_groups cag
                                 JOIN constraint_algo c ON cag.id_constraint = c.id
                                 JOIN groups g ON cag.id_group = g.id");
        }
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter une contrainte à un groupe
    case 'POST':
        $id_group = $input['id_group'] ?? 0;
        $id_constraint = $input['id_constraint'] ?? 0;

        try {
            $stmt = $pdo->prepare("INSERT INTO constraint_algo_groups (id_group, id_constraint) VALUES (?, ?)");
            $stmt->execute([$id_group, $id_constraint]);
            echo json_encode([
                "success"=>true,
                "message"=>"Contrainte ajoutée au groupe"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Supprimer une contrainte d'un groupe
    case 'DELETE':
        $id_group = $input['id_group'] ?? 0;
        $id_constraint = $input['id_constraint'] ?? 0;

        try {
            $stmt = $pdo->prepare("DELETE FROM constraint_algo_groups WHERE id_group=? AND id_constraint=?");
            $stmt->execute([$id_group, $id_constraint]);
            echo json_encode([
                "success"=>true,
                "message"=>"Contrainte retirée du groupe"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);
}
