<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';
requireLogin();
$rows=db()->query('SELECT id,name,quantity,threshold FROM products WHERE quantity <= threshold ORDER BY quantity ASC')->fetchAll();
jsonResponse(['success'=>true,'count'=>count($rows),'alerts'=>$rows]);
