<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require "../config/db.php";

function buildTree($folderId, $pdo) {
    // Dossier courant
    $stmt = $pdo->prepare("SELECT id, nom, ouvert FROM folders WHERE id=?");
    $stmt->execute([$folderId]);
    $folder = $stmt->fetch();

    if (!$folder) return null;

    // Fichiers du dossier
    $stmt = $pdo->prepare("SELECT id, nom, contenu FROM files WHERE parent=?");
    $stmt->execute([$folderId]);
    $files = $stmt->fetchAll();

    foreach ($files as &$file) {
        $file['idParent'] = (int)$folder['id'];
    }

    // Sous-dossiers
    $stmt = $pdo->prepare("SELECT id FROM folders WHERE parent=?");
    $stmt->execute([$folderId]);
    $children = $stmt->fetchAll();

    $folders = [];
    foreach ($children as $child) {
        $childTree = buildTree($child['id'], $pdo);
        if ($childTree) {
            $folders[] = $childTree;
        }
    }

    return [
        "id" => (int)$folder['id'],
        "nom" => $folder['nom'],
        "ouvert" => (int)$folder['ouvert'],
        "files" => $files,
        "folders" => $folders
    ];
}

$userId = $_GET['user_id'] ?? 0;

if (!$userId) {
    echo json_encode(["success"=>false,"error"=>"user_id manquant"]);
    exit;
}

// Récupération du dossier racine utilisateur
$stmt = $pdo->prepare("SELECT dossier FROM users WHERE id=?");
$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user) {
    echo json_encode(["success"=>false,"error"=>"Utilisateur introuvable"]);
    exit;
}

// Construction arbre
$tree = buildTree($user['dossier'], $pdo);

echo json_encode($tree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);