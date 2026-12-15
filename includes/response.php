<?php
function jsonResponse(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
function requestData(): array {
    $raw = file_get_contents('php://input');
    $json = json_decode($raw, true);
    return is_array($json) ? $json : $_POST;
}
function requireMethod(string $method): void {
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        jsonResponse(['success' => false, 'message' => 'Méthode non autorisée.'], 405);
    }
}
function requireLogin(): void {
    if (empty($_SESSION['user_id'])) {
        jsonResponse(['success' => false, 'message' => 'Authentification requise.'], 401);
    }
}
function positiveInt($value, string $field): int {
    $n = filter_var($value, FILTER_VALIDATE_INT);
    if ($n === false || $n < 1) jsonResponse(['success'=>false,'message'=>"Valeur invalide : $field."], 422);
    return $n;
}
