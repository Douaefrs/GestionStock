# StockDress – Frontend

Interface de démonstration réalisée en HTML, CSS et JavaScript.

## Lancer le projet
Ouvrir `index.html` dans un navigateur. Pour le développement, utiliser VS Code avec Live Server.

Identifiants de démonstration : `admin` / `admin123`.

## Pages
- `index.html` : connexion
- `dashboard.html` : tableau de bord
- `products.html` : ajout, affichage, recherche, modification et suppression des vêtements
- `stock.html` : entrées et sorties de stock
- `alerts.html` : alertes de stock faible
- `categories.html` : affichage et ajout des catégories

## Important – intégration PHP/MySQL
Cette version utilise `localStorage` et des données de démonstration dans `js/app.js`. Elle ne constitue pas encore une connexion à MySQL.
Pour l'intégration, la partie Backend devra remplacer les lectures/écritures de démonstration par des appels vers les scripts PHP (par exemple `api/products.php`, `api/categories.php`, `api/stock.php`, `api/login.php`) avec `fetch()`. Les noms et formats des champs doivent être convenus entre Frontend et Backend.
Le seuil de stock est provisoirement fixé à 10 dans la démonstration ; il devra être confirmé et géré par le Backend si nécessaire.
