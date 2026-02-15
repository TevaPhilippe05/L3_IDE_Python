<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

require "../config/db.php";

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if(!$input) $input = $_POST;

switch($method){

    // Lister toutes les contraintes
    case 'GET':
        $stmt = $pdo->query("SELECT * FROM constraint_algo");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;

    // Ajouter une contrainte
    case 'POST':
        $nom = $input['nom'] ?? 'NouvelleContrainte';
        $detail = $input['detail'] ?? '';

        try {
            $stmt = $pdo->prepare("INSERT INTO constraint_algo (nom, detail) VALUES (?, ?)");
            $stmt->execute([$nom, $detail]);
            echo json_encode([
                "success" => true,
                "id" => $pdo->lastInsertId(),
                "message" => "Contrainte créée avec succès"
            ]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Modifier une contrainte
    case 'PUT':
        $id = $input['id'] ?? 0;
        $nom = $input['nom'] ?? '';
        $detail = $input['detail'] ?? '';

        try {
            $stmt = $pdo->prepare("UPDATE constraint_algo SET nom=?, detail=? WHERE id=?");
            $stmt->execute([$nom, $detail, $id]);
            echo json_encode(["success"=>true]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    // Supprimer une contrainte et ses associations
    case 'DELETE':
        $id = $input['id'] ?? 0;

        try {
            // 1️⃣ Supprimer les liens dans constraint_algo_groups
            $stmt = $pdo->prepare("DELETE FROM constraint_algo_groups WHERE id_constraint=?");
            $stmt->execute([$id]);

            // 2️⃣ Supprimer la contrainte
            $stmt = $pdo->prepare("DELETE FROM constraint_algo WHERE id=?");
            $stmt->execute([$id]);

            echo json_encode(["success"=>true,"message"=>"Contrainte et ses associations supprimées"]);
        } catch(PDOException $e){
            echo json_encode(["success"=>false,"error"=>$e->getMessage()]);
        }
        break;

    default:
        echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);
}