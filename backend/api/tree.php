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

function buildTree($path, $userRoot) {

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
        if ($item === '.meta') continue; // Ignorer meta des dossiers

        $fullPath = $path . DIRECTORY_SEPARATOR . $item;

        if (is_dir($fullPath)) {

            $childTree = buildTree($fullPath, $userRoot);
            if ($childTree) {
                $result['folders'][] = $childTree;
            }

        } else {

            if (str_ends_with($item, '.meta')) continue; // Ignorer meta fichiers

            $fileId = getOrCreateFileId($fullPath);

            // Calculer le chemin relatif à l'utilisateur
            $relativePath = ltrim(str_replace($userRoot . DIRECTORY_SEPARATOR, '', $fullPath), DIRECTORY_SEPARATOR);

            $result['files'][] = [
                "id" => $fileId,
                "nom" => $item,
                "path" => str_replace(DIRECTORY_SEPARATOR, '/', $relativePath) // toujours avec des /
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

$tree = buildTree($userRoot, $userRoot);

echo json_encode($tree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);