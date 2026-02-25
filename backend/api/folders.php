<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

define('SANDBOX_ROOT', __DIR__ . '/../sandbox');

function generateUUID() {
    return bin2hex(random_bytes(16));
}

function getFolderId($folderPath) {
    $metaFile = $folderPath . '/.meta';

    if (!file_exists($metaFile)) return null;

    $data = json_decode(file_get_contents($metaFile), true);
    return $data['id'] ?? null;
}

function ensureFolderId($folderPath) {
    $metaFile = $folderPath . '/.meta';

    if (file_exists($metaFile)) {
        return getFolderId($folderPath);
    }

    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

function findFolderById($basePath, $id) {

    if (!is_dir($basePath)) return null;

    $currentId = getFolderId($basePath);
    if ($currentId === $id) {
        return $basePath;
    }

    $items = scandir($basePath);

    foreach ($items as $item) {

        if ($item === '.' || $item === '..') continue;

        $fullPath = $basePath . DIRECTORY_SEPARATOR . $item;

        if (is_dir($fullPath)) {
            $found = findFolderById($fullPath, $id);
            if ($found) return $found;
        }
    }

    return null;
}

function deleteFolderRecursive($dir) {

    $files = scandir($dir);

    foreach ($files as $file) {

        if ($file === '.' || $file === '..') continue;

        $fullPath = $dir . DIRECTORY_SEPARATOR . $file;

        if (is_dir($fullPath)) {
            deleteFolderRecursive($fullPath);
        } else {
            unlink($fullPath);
        }
    }

    rmdir($dir);
}


$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents("php://input"), true);
if (!$input) $input = $_POST;

$userId = intval($input['user_id'] ?? $_GET['user_id'] ?? 0);

if (!$userId) {
    echo json_encode(["success"=>false,"error"=>"user_id manquant"]);
    exit;
}

$userRoot = SANDBOX_ROOT . "/user_" . $userId;

if (!is_dir($userRoot)) {
    echo json_encode(["success"=>false,"error"=>"Utilisateur introuvable"]);
    exit;
}

ensureFolderId($userRoot);

if ($method === 'GET') {
    echo json_encode(["success"=>true]);
    exit;
}

if ($method === 'POST') {

    $nom = $input['nom'] ?? 'NouveauDossier';
    $parentId = $input['parent'] ?? null;

    $parentPath = $parentId
        ? findFolderById($userRoot, $parentId)
        : $userRoot;

    if (!$parentPath) {
        echo json_encode(["success"=>false,"error"=>"Parent introuvable"]);
        exit;
    }

    $newPath = $parentPath . DIRECTORY_SEPARATOR . $nom;

    if (file_exists($newPath)) {
        echo json_encode(["success"=>false,"error"=>"Dossier déjà existant"]);
        exit;
    }

    mkdir($newPath);
    $newId = ensureFolderId($newPath);

    echo json_encode([
        "success"=>true,
        "id"=>$newId
    ]);
    exit;
}

if ($method === 'PUT') {

    $id = $input['id'] ?? null;
    $nouveauNom = $input['nom'] ?? null;
    $nouveauParentId = $input['parent'] ?? null;

    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $currentPath = findFolderById($userRoot, $id);

    if (!$currentPath) {
        echo json_encode(["success"=>false,"error"=>"Dossier introuvable"]);
        exit;
    }

    $targetParentPath = $nouveauParentId
        ? findFolderById($userRoot, $nouveauParentId)
        : dirname($currentPath);

    if (!$targetParentPath) {
        echo json_encode(["success"=>false,"error"=>"Nouveau parent introuvable"]);
        exit;
    }

    $finalName = $nouveauNom ?? basename($currentPath);
    $newPath = $targetParentPath . DIRECTORY_SEPARATOR . $finalName;

    if ($newPath === $currentPath) {
        echo json_encode(["success"=>true]);
        exit;
    }

    if (file_exists($newPath)) {
        echo json_encode(["success"=>false,"error"=>"Nom déjà utilisé"]);
        exit;
    }

    rename($currentPath, $newPath);

    echo json_encode(["success"=>true]);
    exit;
}

if ($method === 'DELETE') {

    $id = $input['id'] ?? null;

    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $folderPath = findFolderById($userRoot, $id);

    if (!$folderPath) {
        echo json_encode(["success"=>false,"error"=>"Dossier introuvable"]);
        exit;
    }

    deleteFolderRecursive($folderPath);

    echo json_encode(["success"=>true]);
    exit;
}

echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);