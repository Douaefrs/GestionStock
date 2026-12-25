
<?php

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

requireLogin();

$pdo = db();

// Total products
$totalProducts = (int) $pdo->query(
    'SELECT COUNT(*) FROM products'
)->fetchColumn();

// Total quantity
$totalQuantity = (int) $pdo->query(
    'SELECT COALESCE(SUM(quantity), 0) FROM products'
)->fetchColumn();

// Low stock products
$lowCount = (int) $pdo->query(
    'SELECT COUNT(*) FROM products
     WHERE quantity <= COALESCE(threshold, 10)'
)->fetchColumn();

// Recent products
$recent = $pdo->query(
    'SELECT
        p.id,
        p.name,
        c.name AS category,
        p.size,
        p.price,
        p.quantity
     FROM products p
     JOIN categories c ON c.id = p.category_id
     ORDER BY p.id DESC
     LIMIT 5'
)->fetchAll();

// JSON response
jsonResponse([
    'success' => true,
    'stats' => [
        'total_products' => $totalProducts,
        'total_quantity' => $totalQuantity,
        'low_stock_count' => $lowCount
    ],
    'recent_products' => $recent
]);

