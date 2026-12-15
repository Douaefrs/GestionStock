<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';
requireLogin();
$pdo = db();

function productInput(): array {
    $name = trim($_POST['name'] ?? '');
    $categoryId = filter_var($_POST['category_id'] ?? null, FILTER_VALIDATE_INT);
    $size = trim($_POST['size'] ?? '');
    $color = trim($_POST['color'] ?? '');
    $price = filter_var($_POST['price'] ?? null, FILTER_VALIDATE_FLOAT);
    $quantity = filter_var($_POST['quantity'] ?? null, FILTER_VALIDATE_INT);
    if ($name==='' || !$categoryId || $size==='' || $color==='' || $price===false || $price<0 || $quantity===false || $quantity<0) {
        jsonResponse(['success'=>false,'message'=>'Veuillez vérifier les champs obligatoires.'], 422);
    }
    return [$name,$categoryId,$size,$color,$price,$quantity];
}
function saveImage(): ?string {
    if (empty($_FILES['image']) || $_FILES['image']['error'] === UPLOAD_ERR_NO_FILE) return null;
    if ($_FILES['image']['error'] !== UPLOAD_ERR_OK) jsonResponse(['success'=>false,'message'=>'Erreur pendant le téléchargement de l’image.'], 422);
    if ($_FILES['image']['size'] > 3 * 1024 * 1024) jsonResponse(['success'=>false,'message'=>'Image trop volumineuse (3 Mo maximum).'], 422);
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($_FILES['image']['tmp_name']);
    $allowed = ['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
    if (!isset($allowed[$mime])) jsonResponse(['success'=>false,'message'=>'Formats autorisés : JPG, PNG, WEBP.'], 422);
    if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0755, true);
    $filename = bin2hex(random_bytes(12)) . '.' . $allowed[$mime];
    if (!move_uploaded_file($_FILES['image']['tmp_name'], UPLOAD_DIR . $filename)) {
        jsonResponse(['success'=>false,'message'=>'Impossible d’enregistrer l’image.'], 500);
    }
    return $filename;
}
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $sql = "SELECT p.id,p.name,p.category_id,c.name AS category,p.size,p.color,p.price,p.quantity,p.threshold,p.image
            FROM products p JOIN categories c ON c.id=p.category_id";
    $params=[];
    if (!empty($_GET['q'])) { $sql .= " WHERE p.name LIKE ? OR CAST(p.id AS CHAR) LIKE ?"; $q='%'.trim($_GET['q']).'%'; $params=[$q,$q]; }
    $sql .= " ORDER BY p.id DESC";
    $stmt=$pdo->prepare($sql); $stmt->execute($params);
    jsonResponse(['success'=>true,'products'=>$stmt->fetchAll()]);
}
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$name,$categoryId,$size,$color,$price,$quantity]=productInput();
    $image=saveImage();
    $stmt=$pdo->prepare('INSERT INTO products(name,category_id,size,color,price,quantity,image) VALUES(?,?,?,?,?,?,?)');
    $stmt->execute([$name,$categoryId,$size,$color,$price,$quantity,$image]);
    jsonResponse(['success'=>true,'id'=>(int)$pdo->lastInsertId(),'message'=>'Vêtement ajouté.'],201);
}
if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    parse_str(file_get_contents('php://input'),$data);
    $id=positiveInt($data['id']??null,'id');
    $stmt=$pdo->prepare('UPDATE products SET name=?,category_id=?,size=?,color=?,price=?,quantity=? WHERE id=?');
    $stmt->execute([trim($data['name']??''),positiveInt($data['category_id']??null,'category_id'),trim($data['size']??''),trim($data['color']??''),$data['price']??0,$data['quantity']??0,$id]);
    jsonResponse(['success'=>true,'message'=>'Vêtement modifié.']);
}
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    parse_str(file_get_contents('php://input'),$data);
    $id=positiveInt($data['id']??null,'id');
    $stmt=$pdo->prepare('DELETE FROM products WHERE id=?');
    $stmt->execute([$id]);
    jsonResponse(['success'=>true,'message'=>'Vêtement supprimé.']);
}
jsonResponse(['success'=>false,'message'=>'Méthode non autorisée.'],405);
