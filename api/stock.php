
<?php

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

requireLogin();

$pdo = db();

// GET: عرض المنتجات وكمياتها
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rows = $pdo->query(
        'SELECT id, name, quantity, threshold
         FROM products
         ORDER BY name'
    )->fetchAll();

    jsonResponse([
        'success' => true,
        'products' => $rows
    ]);
}

// POST: تسجيل حركة المخزون
requireMethod('POST');

$data = requestData();

$productId = positiveInt($data['product_id'] ?? null, 'product_id');
$quantity = positiveInt($data['quantity'] ?? null, 'quantity');
$type = $data['type'] ?? '';

if (!in_array($type, ['in', 'out'], true)) {
    jsonResponse([
        'success' => false,
        'message' => 'Type de mouvement invalide.'
    ], 422);
}

$userId = $_SESSION['user_id'] ?? null;

if (!$userId) {
    jsonResponse([
        'success' => false,
        'message' => 'Session utilisateur invalide. Veuillez vous reconnecter.'
    ], 401);
}

try {
    $pdo->beginTransaction();

    // Verrouiller le produit pendant la transaction
    $stmt = $pdo->prepare(
        'SELECT quantity FROM products WHERE id = ? FOR UPDATE'
    );
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        $pdo->rollBack();

        jsonResponse([
            'success' => false,
            'message' => 'Vêtement introuvable.'
        ], 404);
    }

    $currentQty = (int) $product['quantity'];

    $newQty = $type === 'in'
        ? $currentQty + $quantity
        : $currentQty - $quantity;

    if ($newQty < 0) {
        $pdo->rollBack();

        jsonResponse([
            'success' => false,
            'message' => 'Stock insuffisant pour cette sortie.'
        ], 422);
    }

    // Mettre à jour le stock
    $stmt = $pdo->prepare(
        'UPDATE products SET quantity = ? WHERE id = ?'
    );
    $stmt->execute([$newQty, $productId]);

    // Enregistrer le mouvement
    $stmt = $pdo->prepare(
        'INSERT INTO stock_movements (product_id, type, quantity, user_id)
         VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([
        $productId,
        $type,
        $quantity,
        $userId
    ]);

    $pdo->commit();

    jsonResponse([
        'success' => true,
        'new_quantity' => $newQty,
        'message' => 'Mouvement enregistré.'
    ]);

} catch (Throwable $e) {

    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    jsonResponse([
        'success' => false,
        'message' => 'Erreur pendant le mouvement de stock.'
    ], 500);
}
