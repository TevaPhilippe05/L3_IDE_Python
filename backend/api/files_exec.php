<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Access-Control-Expose-Headers: Content-Disposition");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

define('SANDBOX_ROOT', __DIR__ . '/../sandbox');

function generateUUID() {
    return bin2hex(random_bytes(16));
}

function getFileId($filePath) {
    $metaFile = $filePath . '.meta';
    if (!file_exists($metaFile)) return null;
    $data = json_decode(file_get_contents($metaFile), true);
    return $data['id'] ?? null;
}

function ensureFileId($filePath) {
    $metaFile = $filePath . '.meta';
    if (file_exists($metaFile)) return getFileId($filePath);
    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

$userId = intval($input['userId'] ?? $_GET['userId'] ?? 0);

if (!$userId) {
    echo json_encode(["success" => false, "error" => "userId manquant"]);
    exit;
}

$userRoot = SANDBOX_ROOT . '/user_' . $userId;

if (!is_dir($userRoot)) {
    echo json_encode(["success" => false, "error" => "Utilisateur introuvable"]);
    exit;
}

// POST
if ($method === 'POST') {
    $relativePath = ltrim($input['path'] ?? '', '/');
    $content = $input['content'] ?? '';

    if (!$relativePath) {
        echo json_encode(["success" => false, "error" => "Chemin manquant"]);
        exit;
    }

    $target = realpath($userRoot) . '/' . $relativePath;

    // Sécurité : le chemin doit rester dans le dossier de l'utilisateur
    $targetDir = dirname($target);
    if (!str_starts_with($targetDir . '/', realpath($userRoot) . '/')) {
        http_response_code(403);
        echo json_encode(["success" => false, "error" => "Accès interdit"]);
        exit;
    }

    // Crée les dossiers intermédiaires si nécessaire
    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0777, true);
    }

    file_put_contents($target, $content);
    $id = ensureFileId($target);

    echo json_encode(["success" => true, "id" => $id, "path" => $relativePath]);
    exit;
}

// GET
if ($method === 'GET') {

    function listFiles($dir, $base) {
        $result = [];
        $allowed = ['py', 'txt', 'json', 'csv'];
        $iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir));
        foreach ($iterator as $file) {
            if (!$file->isFile()) continue;
            if (str_ends_with($file->getFilename(), '.meta')) continue;
            if (!in_array($file->getExtension(), $allowed)) continue;

            $relativePath = str_replace($base . DIRECTORY_SEPARATOR, '', $file->getPathname());
            $relativePath = str_replace('\\', '/', $relativePath);

            $result[] = [
                'path'    => $relativePath,
                'content' => file_get_contents($file->getPathname()),
                'id'      => getFileId($file->getPathname())
            ];
        }
        return $result;
    }

    echo json_encode(listFiles($userRoot, $userRoot));
    exit;
}

http_response_code(405);
echo json_encode(["success" => false, "error" => "Méthode non supportée"]);