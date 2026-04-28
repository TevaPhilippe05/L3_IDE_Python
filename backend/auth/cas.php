<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    exit(0);
}

require_once __DIR__ . "/../config/db.php";

$env     = parse_ini_file(__DIR__ . "/../../.env");
$CAS     = "https://cas-usmb.grenet.fr";
$SERVICE = $env["APP_URL"] ?? "https://respect-algo.dptinfo-usmb.fr/";

// retourne l'URL de login
if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $url = $CAS . "/login?service=" . urlencode($SERVICE);
    echo json_encode(["success" => true, "data" => ["url" => $url]]);
    exit;
}

// valide le ticket
if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $input  = json_decode(file_get_contents("php://input"), true) ?? [];
    $ticket = $input["ticket"] ?? "";

    if (!$ticket) {
        http_response_code(400);
        echo json_encode(["success" => false, "error" => "Ticket manquant"]);
        exit;
    }

    // Validation du ticket auprès du CAS
    $validateUrl = $CAS . "/serviceValidate"
        . "?ticket=" . urlencode($ticket)
        . "&service=" . urlencode($SERVICE);

    $ctx    = stream_context_create(["http" => ["timeout" => 10]]);
    $xmlRaw = @file_get_contents($validateUrl, false, $ctx);

    if ($xmlRaw === false) {
        http_response_code(502);
        echo json_encode(["success" => false, "error" => "Impossible de contacter le serveur CAS"]);
        exit;
    }

    // Parse du XML de réponse CAS (regex, évite les problèmes de SimpleXML)
    if (strpos($xmlRaw, "<cas:authenticationFailure") !== false) {
        http_response_code(401);
        echo json_encode(["success" => false, "error" => "Ticket CAS invalide ou expiré"]);
        exit;
    }

    if (strpos($xmlRaw, "<cas:authenticationSuccess") === false) {
        http_response_code(401);
        echo json_encode(["success" => false, "error" => "Authentification CAS échouée"]);
        exit;
    }

    // Extraction du login universitaire
    preg_match('/<cas:user>(.*?)<\/cas:user>/s', $xmlRaw, $m);
    $uid = trim($m[1] ?? "");

    if (!$uid) {
        http_response_code(502);
        echo json_encode(["success" => false, "error" => "Login CAS introuvable dans la réponse"]);
        exit;
    }

    // Extraction des attributs (sn, givenName, mail, eduPersonAffiliation…)
    $attrs = [];
    if (preg_match('/<cas:attributes>(.*?)<\/cas:attributes>/s', $xmlRaw, $block)) {
        preg_match_all('/<cas:(\w+)>(.*?)<\/cas:\1>/s', $block[1], $matches, PREG_SET_ORDER);
        foreach ($matches as $match) {
            $attrs[$match[1]] = html_entity_decode(trim($match[2]), ENT_XML1 | ENT_HTML5);
        }
    }

    $affil      = $attrs["eduPersonAffiliation"] ?? $attrs["affiliation"] ?? "";
    $enseignant = (str_contains($affil, "staff") || str_contains($affil, "faculty")) ? 1 : 0;

    // SuperUtilisateurs
    $superusers = ["cagnonle", "palancac", "ramelje", "ferraris", "fauconch", "laminiec", "struffic", "philipte"];

    try {
        $stmt = $pdo->prepare("SELECT * FROM users WHERE nom = ?");
        $stmt->execute([$uid]);
        $user = $stmt->fetch();

        if (!$user) {
            $stmt = $pdo->prepare("INSERT INTO users (nom, enseignant) VALUES (?, ?)");
            $stmt->execute([$uid, $enseignant]);
            $userId = $pdo->lastInsertId();

            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
        } else if (!in_array($uid, $superusers)) {
            $stmt = $pdo->prepare("UPDATE users SET enseignant = ? WHERE id = ?");
            $stmt->execute([$enseignant, $user["id"]]);
            $user["enseignant"] = $enseignant;
        }

        // Crée le sandbox si absent (utilisateurs existants avant l'ajout de cette logique)
        $sandbox = __DIR__ . "/../sandbox/user_" . $user["id"];
        if (!is_dir($sandbox)) {
            mkdir($sandbox, 0755, true);
        }

        echo json_encode(["success" => true, "data" => array_merge((array)$user, ["cas_attrs" => $attrs])]);

    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "error" => "Erreur base de données"]);
    }
    exit;
}

http_response_code(405);
echo json_encode(["success" => false, "error" => "Méthode non autorisée"]);
