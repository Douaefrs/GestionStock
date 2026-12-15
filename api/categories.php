<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';
requireLogin();
$pdo = db();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rows = $pdo->query("SELECT c.id, c.name, COUNT(p.id) AS product_count
                         FROM categories c LEFT JOIN products p ON p.category_id=c.id
                         GROUP BY c.id, c.name ORDER BY c.name")->fetchAll();
    jsonResponse(['success'=>true,'categories'=>$rows]);
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = requestData();
    $name = trim($data['name'] ?? '');
    if ($name === '') jsonResponse(['success'=>false,'message'=>'Le nom est obligatoire.'], 422);
    try {
        $stmt = $pdo->prepare('INSERT INTO categories(name) VALUES (?)');
        $stmt->execute([$name]);
        jsonResponse(['success'=>true,'id'=>(int)$pdo->lastInsertId(),'message'=>'Catégorie ajoutée.'], 201);
    } catch (PDOException $e) {
        if ($e->getCode() === '23000') jsonResponse(['success'=>false,'message'=>'Cette catégorie existe déjà.'], 409);
        throw $e;
    }
}
jsonResponse(['success'=>false,'message'=>'Méthode non autorisée.'], 405);
