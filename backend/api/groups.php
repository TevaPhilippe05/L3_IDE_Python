<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if(!$input) $input = $_POST;

switch($method){

    // Lister tous les groupes
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM groups");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter un groupe
    case 'POST':
        $nom = $input['nom'] ?? 'NouveauGroupe';
        $cle = $input['cle'] ?? '';

        try {
            $stmt = $pdo->prepare("INSERT INTO groups (nom, cle) VALUES (?, ?)");
            $stmt->execute([$nom, $cle]);
            echo json_encode([
                "success"=>true,
                "id"=>$pdo->lastInsertId(),
                "message"=>"Groupe créé avec succès"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Modifier un groupe
    case 'PUT':
        $id = $input['id'] ?? 0;
        $nom = $input['nom'] ?? '';
        $cle = $input['cle'] ?? '';

        try {
            $stmt = $pdo->prepare("UPDATE groups SET nom=?, cle=? WHERE id=?");
            $stmt->execute([$nom, $cle, $id]);
            echo json_encode(["success"=>true]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Supprimer un groupe avec ses dépendances
    case 'DELETE':
        $id = $input['id'] ?? 0;

        try {
            // 1️⃣ Supprimer les users_groups liés
            $stmt = $pdo->prepare("DELETE FROM users_groups WHERE id_group=?");
            $stmt->execute([$id]);

            // 2️⃣ Supprimer les constraint_algo_groups liés
            $stmt = $pdo->prepare("DELETE FROM constraint_algo_groups WHERE id_group=?");
            $stmt->execute([$id]);

            // 3️⃣ Supprimer le groupe
            $stmt = $pdo->prepare("DELETE FROM groups WHERE id=?");
            $stmt->execute([$id]);

            echo json_encode(["success"=>true,"message"=>"Groupe et ses dépendances supprimés"]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);
}
