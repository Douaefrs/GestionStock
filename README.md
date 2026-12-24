# StockDress – Gestion de stock

Application web de gestion du stock d'un magasin de vêtements.

## Collaboratrices

- Douae Farssi
- Ibtihal Fella

## Liens

- Dépôt GitHub : https://github.com/Douaefrs/GestionStock
- Application en ligne : À COMPLÉTER
- Plateforme cloud : InfinityFree

## Fonctionnalités

- Connexion et déconnexion
- Tableau de bord avec statistiques
- Ajout, modification, suppression et recherche des vêtements
- Gestion des catégories
- Entrées et sorties de stock
- Alertes de stock faible

## Technologies

HTML, CSS, JavaScript, PHP 8, MySQL, XAMPP.

## Structure

- `frontend/` : interface utilisateur
- `api/` : API PHP
- `config/` : configuration
- `includes/` : connexion à la base et fonctions communes
- `database.sql` : création de la base de données

## Installation locale

1. Copier le dossier `GestionStock` dans `C:/xampp/htdocs/`.
2. Démarrer Apache et MySQL depuis XAMPP.
3. Importer `database.sql` dans phpMyAdmin.
4. Vérifier les paramètres dans `config/config.php`.
5. Créer un compte administrateur (voir ci-dessous).
6. Ouvrir http://localhost/GestionStock/frontend/

## Création du compte administrateur

Générer un hash avec un mot de passe de votre choix :

```
C:\xampp\php\php.exe -r "echo password_hash('VotreMotDePasse', PASSWORD_DEFAULT);"
```

Puis ajouter dans phpMyAdmin, table `users`, une ligne avec le nom d'utilisateur et ce hash dans `password_hash`.