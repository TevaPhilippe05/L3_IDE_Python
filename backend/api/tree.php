<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

define('SANDBOX_ROOT', __DIR__ . '/../sandbox');

function generateUUID() {
    return bin2hex(random_bytes(16));
}

function getOrCreateFolderId($folderPath) {

    $metaFile = $folderPath . '/.meta';

    if (file_exists($metaFile)) {
        $data = json_decode(file_get_contents($metaFile), true);
        if (isset($data['id'])) {
            return $data['id'];
        }
    }

    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

function getOrCreateFileId($filePath) {

    $metaFile = $filePath . '.meta';

    if (file_exists($metaFile)) {
        $data = json_decode(file_get_contents($metaFile), true);
        if (isset($data['id'])) {
            return $data['id'];
        }
    }

    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

function buildTree($path) {

    if (!is_dir($path)) return null;

    $folderId = getOrCreateFolderId($path);

    $result = [
        "id" => $folderId,
        "nom" => basename($path),
        "ouvert" => 0,
        "files" => [],
        "folders" => []
    ];

    $items = scandir($path);

    foreach ($items as $item) {

        if ($item === '.' || $item === '..') continue;

        // Ignorer les fichiers meta internes
        if ($item === '.meta') continue;

        $fullPath = $path . DIRECTORY_SEPARATOR . $item;

        if (is_dir($fullPath)) {

            $childTree = buildTree($fullPath);
            if ($childTree) {
                $result['folders'][] = $childTree;
            }

        } else {

            // Ignorer les .meta des fichiers
            if (str_ends_with($item, '.meta')) continue;

            $fileId = getOrCreateFileId($fullPath);

            $result['files'][] = [
                "id" => $fileId,
                "nom" => $item
            ];
        }
    }

    return $result;
}

$userId = $_GET['user_id'] ?? 0;

if (!$userId) {
    echo json_encode(["success"=>false,"error"=>"user_id manquant"]);
    exit;
}

$userId = intval($userId);

$userRoot = SANDBOX_ROOT . "/user_" . $userId;

if (!is_dir($userRoot)) {
    echo json_encode(["success"=>false,"error"=>"Utilisateur introuvable"]);
    exit;
}

// Créer .meta pour racine si absent
getOrCreateFolderId($userRoot);

$tree = buildTree($userRoot);

echo json_encode($tree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);