# StockDress – Frontend

Interface web de gestion de stock d'un magasin de vêtements, réalisée en HTML, CSS et JavaScript.

## Lancer le projet

1. Copier le dossier `GestionStock` dans `C:/xampp/htdocs/`.
2. Démarrer Apache et MySQL depuis XAMPP.
3. Importer `database.sql` dans phpMyAdmin.
4. Ouvrir http://localhost/GestionStock/frontend/

Un compte administrateur doit exister dans la table `users`, avec un mot de passe haché par `password_hash()`.

## Pages

- `index.html` : connexion
- `dashboard.html` : tableau de bord
- `products.html` : ajout, affichage, recherche, modification et suppression des vêtements
- `stock.html` : entrées et sorties de stock
- `alerts.html` : alertes de stock faible
- `categories.html` : affichage et ajout des catégories

## Intégration Backend

Le frontend communique avec l'API PHP (dossier `api/`) via `fetch()`. Les données sont enregistrées dans la base MySQL `stockdress`.

Le seuil d'alerte est enregistré dans la colonne `threshold` de la table `products` (10 par défaut).