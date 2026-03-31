<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
header("Access-Control-Expose-Headers: Content-Disposition");

define('SANDBOX_ROOT', __DIR__ . '/../sandbox');


// ------------------------------------
// --------- FONCTIONS UTILES ---------
// ------------------------------------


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

    if (file_exists($metaFile)) {
        return getFileId($filePath);
    }

    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

function getFolderId($folderPath) {
    $metaFile = $folderPath . '/.meta';

    if (!file_exists($metaFile)) return null;

    $data = json_decode(file_get_contents($metaFile), true);
    return $data['id'] ?? null;
}

function findFolderById($basePath, $id) {

    if (!is_dir($basePath)) return null;

    if (getFolderId($basePath) === $id) {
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

function findFileById($basePath, $id) {

    $items = scandir($basePath);

    foreach ($items as $item) {

        if ($item === '.' || $item === '..') continue;

        $fullPath = $basePath . DIRECTORY_SEPARATOR . $item;

        if (is_dir($fullPath)) {

            $found = findFileById($fullPath, $id);
            if ($found) return $found;

        } else {

            if (str_ends_with($item, '.meta')) continue;

            if (getFileId($fullPath) === $id) {
                return $fullPath;
            }
        }
    }

    return null;
} 

// Renvoie un nom de fichier unique (ajoute (1) si le nom de fichier est déjà utilisé )
function getUniqueName($path) {
    $info = pathinfo($path);
    $dir = $info['dirname'];
    $name = $info['filename'];
    $ext = isset($info['extension']) ? '.' . $info['extension'] : '';

    $i = 1;
    $newPath = $path;

    while (file_exists($newPath)) {
        $newPath = $dir . DIRECTORY_SEPARATOR . $name . " ($i)" . $ext;
        $i++;
    }

    return $newPath;
}

// ---------------------------------------
// --------- DONNÉES NECESSAIRES ---------
// ---------------------------------------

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




// -----------------------------
// --------- RÉCUPÉRER ---------
// -----------------------------


if ($method === 'GET') {

    $id = $_GET['id'] ?? null;
    $download = isset($_GET['download']);

    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $filePath = findFileById($userRoot, $id);

    if (!$filePath) {
        echo json_encode(["success"=>false,"error"=>"Fichier introuvable"]);
        exit;
    }

    // Pour récupérer directement le fichier sous forme de fichier
     if ($download) {
        if (!file_exists($filePath)) {
            http_response_code(404);
            echo "Fichier introuvable";
            exit;
        }

        header('Content-Description: File Transfer');
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename="' . basename($filePath) . '"');
        header('Content-Length: ' . filesize($filePath));
        header('Cache-Control: no-cache');

        readfile($filePath);
        exit;
    }

    // Pour récupérer uniquement les informations du fichiers

    // chemin du fichier sans le dossier user_X
    $relativePath = ltrim(str_replace($userRoot, '', $filePath), DIRECTORY_SEPARATOR);
    // Pour que les séparateurs entre les noms de fichiers/dossiers soient : '/'
    $relativePath = str_replace('\\', '/', $relativePath);


    echo json_encode([
        "success"=>true,
        "id"=>$id,
        "nom"=>basename($filePath),
        "contenu"=>file_get_contents($filePath),
        "path"=> $relativePath
    ]);
    exit;
}



// -------------------------
// --------- CRÉER ---------
// -------------------------

if ($method === 'POST') {

    // Pour télécharger un fichier
    if(!empty($_FILES['file'])){

        $file = $_FILES['file'];

        $nom = basename($file['name']);
        $parentId = $_POST['parent'] ?? null;

        $parentPath = $parentId
            ? findFolderById($userRoot, $parentId)
            : $userRoot;

        if (!$parentPath) {
            echo json_encode(["success"=>false,"error"=>"Parent introuvable"]);
            exit;
        }

        $newPath = getUniqueName($parentPath . DIRECTORY_SEPARATOR . $nom);

        if (file_exists($newPath)) {
            echo json_encode(["success"=>false,"error"=>"Fichier déjà existant"]);
            exit;
        }

        if (move_uploaded_file($file['tmp_name'], $newPath)) {

            $newId = ensureFileId($newPath);

            echo json_encode([
                "success" => true,
                "id" => $newId
            ]);
        } else {
            echo json_encode([
                "success"=>false,
                "error"=>"Upload échoué",
                "debug"=>$file
            ]);
        }

        exit;
    }

    // Pour créer un fichier à partir d'un nom, d'un contenu et d'un dossier parent
    $nom = $input['nom'] ?? 'NouveauFichier.txt';
    $contenu = $input['contenu'] ?? '';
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
        echo json_encode(["success"=>false,"error"=>"Fichier déjà existant"]);
        exit;
    }

    file_put_contents($newPath, $contenu);
    $newId = ensureFileId($newPath);

    echo json_encode([
        "success"=>true,
        "id"=>$newId
    ]);
    exit;
}


// ---------------------------
// ---------MODIFIER ---------
// ---------------------------

if ($method === 'PUT') {

    $id = $input['id'] ?? null;
    $nouveauNom = $input['nom'] ?? null;
    $nouveauContenu = $input['contenu'] ?? null;
    $nouveauParentId = $input['parent'] ?? null;

    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $currentPath = findFileById($userRoot, $id);

    if (!$currentPath) {
        echo json_encode(["success"=>false,"error"=>"Fichier introuvable"]);
        exit;
    }

    // Modifier contenu
    if ($nouveauContenu !== null) {
        file_put_contents($currentPath, $nouveauContenu);
    }

    // Déplacement / renommage
    if ($nouveauNom !== null || $nouveauParentId !== null) {

        $targetParentPath = $nouveauParentId
            ? findFolderById($userRoot, $nouveauParentId)
            : dirname($currentPath);

        if (!$targetParentPath) {
            echo json_encode(["success"=>false,"error"=>"Parent introuvable"]);
            exit;
        }

        $finalName = $nouveauNom ?? basename($currentPath);
        $newPath = $targetParentPath . DIRECTORY_SEPARATOR . $finalName;

        if ($newPath !== $currentPath) {

            if (file_exists($newPath)) {
                echo json_encode(["success"=>false,"error"=>"Nom déjà utilisé"]);
                exit;
            }

            rename($currentPath, $newPath);

            // déplacer aussi le .meta
            rename($currentPath . '.meta', $newPath . '.meta');
        }
    }

    echo json_encode(["success"=>true]);
    exit;
}

// -----------------------------
// --------- SUPPRIMER ---------
// -----------------------------

if ($method === 'DELETE') {

    $id = $input['id'] ?? null;

    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $filePath = findFileById($userRoot, $id);

    if (!$filePath) {
        echo json_encode(["success"=>false,"error"=>"Fichier introuvable"]);
        exit;
    }

    unlink($filePath);

    if (file_exists($filePath . '.meta')) {
        unlink($filePath . '.meta');
    }

    echo json_encode(["success"=>true]);
    exit;
}


// --------------------------
// --------- ERREUR ---------
// --------------------------

echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);