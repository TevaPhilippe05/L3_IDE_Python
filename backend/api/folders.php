<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");
// header("Content-Type: application/json");
header("Access-Control-Expose-Headers: Content-Disposition");


define('SANDBOX_ROOT', __DIR__ . '/../sandbox');



// ------------------------------------
// --------- FONCTIONS UTILES ---------
// ------------------------------------

// Génère un id unique
function generateUUID() {
    return bin2hex(random_bytes(16));
}

// Récupère l'id d'un dossier
function getFolderId($folderPath) {
    $metaFile = $folderPath . '/.meta';

    if (!file_exists($metaFile)) return null;

    $data = json_decode(file_get_contents($metaFile), true);
    return $data['id'] ?? null;
}

// s'assure qu'un dossier a un id unique associé
function ensureFolderId($folderPath) {
    $metaFile = $folderPath . '/.meta';
    if (file_exists($metaFile)) return getFolderId($folderPath);
    $id = generateUUID();
    file_put_contents($metaFile, json_encode(["id" => $id]));
    return $id;
}

// renvoie l'id d'un fichier à partir de son chemin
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

// Renvoie un dossier en fonction de son id (dans le repertoire de l'utilsiateur donné)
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

// Supprime récursivement
function deleteFolderRecursive($dir) {
    foreach (scandir($dir) as $file) {
        if ($file === '.' || $file === '..') continue;
        $fullPath = $dir . DIRECTORY_SEPARATOR . $file;
        if (is_dir($fullPath)) deleteFolderRecursive($fullPath);
        else unlink($fullPath);
    }
    rmdir($dir);
}

// Fonction récursive pour construire l'arbre avec fichiers enrichis
function buildTreeWithFiles($path, $userRoot) {
    if (!is_dir($path)) return null;

    $folderId = ensureFolderId($path);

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
        if ($item === '.meta') continue;

        $fullPath = $path . DIRECTORY_SEPARATOR . $item;

        if (is_dir($fullPath)) {
            $childTree = buildTreeWithFiles($fullPath, $userRoot);
            if ($childTree) $result['folders'][] = $childTree;
        } else {
            if (str_ends_with($item, '.meta')) continue;

            $fileId = ensureFileId($fullPath);

            $relativePath = ltrim(str_replace($userRoot . DIRECTORY_SEPARATOR, '', $fullPath), DIRECTORY_SEPARATOR);

            $result['files'][] = [
                "id" => $fileId,
                "nom" => $item,
                "path" => str_replace(DIRECTORY_SEPARATOR, '/', $relativePath),
                "contenu" => file_get_contents($fullPath)
            ];
        }
    }

    return $result;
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

$userRoot = SANDBOX_ROOT . "/user_" . $userId; // chemin du répertoire personnel du user

if (!is_dir($userRoot)) {
    echo json_encode(["success"=>false,"error"=>"Utilisateur introuvable"]);
    exit;
}

ensureFolderId($userRoot);




// -----------------------------
// --------- RÉCUPÉRER ---------
// -----------------------------


if ($method === 'GET') {
    $folderId = $_GET['id'] ?? null;
    $download = isset($_GET['download']);
    $userName = $_GET['user_name'] ?? '';

    if (!$folderId) {
        echo json_encode(["success" => false, "error" => "ID du dossier manquant"]);
        exit;
    }

    $folderPath = findFolderById($userRoot, $folderId);

    if (!$folderPath) {
        echo json_encode(["success" => false, "error" => "Dossier introuvable"]);
        exit;
    }

    // pour télécharger le dossier
    if ($download) {
        $zipPath = sys_get_temp_dir() . '/' . uniqid() . '.zip';

        if($userName != ""){ // si le dossier téléchargé est la racine, on prend le nom de l'utilisateur comme nom pour le dossier zippé
            $zipName = $userName . '.zip';
            $folderBaseName = $userName ;
        }else{
            $zipName = basename($folderPath) . '.zip';
            $folderBaseName = basename($folderPath);
        }

        $zip = new ZipArchive();
        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== TRUE) {
            http_response_code(500);
            exit("Impossible de créer le ZIP");
        }

        $files = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($folderPath, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::LEAVES_ONLY
        );


        foreach ($files as $file) {
            if (!$file->isDir()) {
                $filePath = $file->getRealPath();
                if (str_ends_with($filePath, '.meta')) continue;
                $folderBaseNameTmp = basename($folderPath);

                // chemin relatif avec dossier parent
                $path_tmp = ($pos = strrpos($filePath, $folderBaseNameTmp . '\\')) !== false
                    ? substr($filePath, $pos + strlen($folderBaseNameTmp . '\\'))
                    : '';
                $relativePath = $folderBaseName . '/' . str_replace('\\', '/', $path_tmp);
                

                // $relativePath = $folderBaseName . '/' . str_replace('\\', '/', substr($filePath, strlen(dirname($folderPath) . DIRECTORY_SEPARATOR)));
                $zip->addFile($filePath, $relativePath);
            }
        }

        $zip->close();

        header("Content-Type: application/zip");
        header("Content-Disposition: attachment; filename=\"$zipName\"");
        header("Content-Length: " . filesize($zipPath));
        header("Access-Control-Expose-Headers: Content-Disposition");

        readfile($zipPath);
        unlink($zipPath);
        exit;
    }

    


    // Renvoie le dossier sous forme d'arbre contenant ses sous dossiers et sous fichiers
    $tree = buildTreeWithFiles($folderPath, $userRoot);
    echo json_encode($tree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit;
}



// -------------------------
// --------- CRÉER ---------
// -------------------------

// Crée un dossier en fonction de l'id du user, d'un nom, et de son dossier parent
if ($method === 'POST') {

    $nom = $input['nom'] ?? 'NouveauDossier';
    $parentId = $input['parent'] ?? null;

    $parentPath = $parentId ? findFolderById($userRoot, $parentId) : $userRoot;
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



// ----------------------------
// --------- MODIFIER ---------
// ----------------------------

// Modifie un dossier
if ($method === 'PUT') {
    $id = $input['id'] ?? null;
    $nouveauNom = $input['nom'] ?? null;
    $nouveauParentId = $input['parent'] ?? null;

    // vérifie l'id
    if (!$id) {
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    // récupère et vérifie l'existence du dossier
    $currentPath = findFolderById($userRoot, $id);
    if (!$currentPath) {
        echo json_encode(["success"=>false,"error"=>"Dossier introuvable"]);
        exit;
    }

    // récupère et modifie le parent dossier
    $targetParentPath = $nouveauParentId
        ? findFolderById($userRoot, $nouveauParentId)
        : dirname($currentPath);
    if (!$targetParentPath) {
        echo json_encode(["success"=>false,"error"=>"Nouveau parent introuvable"]);
        exit;
    }

    // récupère et modifie le nom du dossier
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



// -----------------------------
// --------- SUPPRIMER ---------
// -----------------------------

// Supprime un dossier
if ($method === 'DELETE') {

    $id = $input['id'] ?? null;
    if (!$id) { // si pas d'id -> erreur
        echo json_encode(["success"=>false,"error"=>"ID manquant"]);
        exit;
    }

    $folderPath = findFolderById($userRoot, $id);
    if (!$folderPath) { // si le dossier n'est pas trouvé -> erreur
        echo json_encode(["success"=>false,"error"=>"Dossier introuvable"]);
        exit;
    }

    deleteFolderRecursive($folderPath); // supprime ses enfants
    echo json_encode(["success"=>true]);
    exit;
}


// --------------------------
// --------- ERREUR ---------
// --------------------------

echo json_encode(["success"=>false,"error"=>"Méthode non supportée"]);