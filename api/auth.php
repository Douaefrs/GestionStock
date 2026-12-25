
<?php

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

$action = $_GET['action'] ?? '';

if ($action === 'login') {

    requireMethod('POST');

    $data = requestData();

    $username = trim($data['username'] ?? '');
    $password = (string) ($data['password'] ?? '');

    if ($username === '' || $password === '') {
        jsonResponse([
            'success' => false,
            'message' => 'Veuillez saisir le nom d’utilisateur et le mot de passe.'
        ], 422);
    }

    $stmt = db()->prepare(
        'SELECT id, username, password_hash
         FROM users
         WHERE username = ?'
    );

    $stmt->execute([$username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        jsonResponse([
            'success' => false,
            'message' => 'Nom d’utilisateur ou mot de passe incorrect.'
        ], 401);
    }

    session_regenerate_id(true);

    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['username'] = $user['username'];

    jsonResponse([
        'success' => true,
        'user' => [
            'id' => (int) $user['id'],
            'username' => $user['username']
        ]
    ]);
}

if ($action === 'logout') {

    requireMethod('POST');

    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }

    session_destroy();

    jsonResponse([
        'success' => true,
        'message' => 'Déconnexion réussie.'
    ]);
}

if ($action === 'me') {

    requireLogin();

    jsonResponse([
        'success' => true,
        'user' => [
            'id' => (int) $_SESSION['user_id'],
            'username' => $_SESSION['username']
        ]
    ]);
}

jsonResponse([
    'success' => false,
    'message' => 'Action inconnue.'
], 404);
