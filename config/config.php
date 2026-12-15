<?php
declare(strict_types=1);

define('DB_HOST', 'localhost');
define('DB_NAME', 'stockdress');
define('DB_USER', 'root');
define('DB_PASS', ''); // XAMPP par défaut : mot de passe vide
define('APP_ROOT', dirname(__DIR__));
define('UPLOAD_DIR', APP_ROOT . '/uploads/');
define('UPLOAD_URL', '../uploads/');

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
