# StockDress – Backend PHP / MySQL

Backend REST léger pour PHP 8+ / MySQL (PDO), prévu pour XAMPP.

## Installation XAMPP
1. Copier le dossier `StockDress_Backend` dans `C:/xampp/htdocs/`.
2. Démarrer Apache et MySQL depuis XAMPP.
3. Ouvrir `http://localhost/phpmyadmin`.
4. Importer le fichier `database.sql`.
5. Vérifier `config/config.php` (XAMPP par défaut : root, mot de passe vide).
6. Ouvrir une fois `http://localhost/StockDress_Backend/api/setup_admin.php`.
7. Supprimer `api/setup_admin.php` après création du compte.
8. Tester `http://localhost/StockDress_Backend/api/auth.php?action=me` après connexion.

Compte de démonstration : `admin` / `admin123`.

## Endpoints
- `POST api/auth.php?action=login` : `{ "username":"admin", "password":"admin123" }`
- `POST api/auth.php?action=logout`
- `GET api/auth.php?action=me`
- `GET api/dashboard.php`
- `GET api/products.php` ; `GET api/products.php?q=robe`
- `POST api/products.php` : multipart/form-data (`name`, `category_id`, `size`, `color`, `price`, `quantity`, `image` facultative)
- `PUT api/products.php` : form-urlencoded (`id`, `name`, `category_id`, `size`, `color`, `price`, `quantity`)
- `DELETE api/products.php` : form-urlencoded (`id`)
- `GET api/categories.php`
- `POST api/categories.php` : JSON `{ "name":"Accessoires" }`
- `GET api/stock.php`
- `POST api/stock.php` : JSON `{ "product_id":1, "type":"in", "quantity":5 }` ou `type:"out"`
- `GET api/alerts.php`

Toutes les réponses sont JSON. Les routes sauf login requièrent une session PHP.

## Contrat Frontend / Backend
Le frontend doit appeler les endpoints avec `fetch()` et `credentials: 'same-origin'` pour envoyer le cookie de session. Pour `POST` produit, utiliser `FormData`; ne pas définir manuellement l'en-tête `Content-Type`. Pour les autres données JSON, envoyer `Content-Type: application/json`.

La version frontend de démonstration précédemment fournie utilise localStorage : elle ne sera pas connectée automatiquement à ce backend. Il faut remplacer ses lectures/écritures locales par les appels `fetch()` décrits ci-dessus et utiliser `category_id` (identifiant SQL) au lieu du nom seul.

## Remarques
- Le seuil de stock est défini par défaut à 10.
- La suppression d'un vêtement référencé dans l'historique des mouvements est bloquée par la clé étrangère `RESTRICT` : il faut conserver l'historique ou définir une règle métier avant d'autoriser cette suppression.
- Pour un vrai déploiement, ajouter protection CSRF, HTTPS, règles de validation plus strictes et gestion des rôles.
