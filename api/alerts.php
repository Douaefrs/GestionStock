
<?php

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

requireLogin();

$pdo = db();

$rows = $pdo->query(
    'SELECT id, name, quantity, threshold
     FROM products
     WHERE quantity <= COALESCE(threshold, 10)
     ORDER BY quantity ASC'
)->fetchAll();

jsonResponse([
    'success' => true,
    'count' => count($rows),
    'alerts' => $rows
]);
