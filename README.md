# StockDress – Gestion de stock

## Présentation du projet

StockDress est une application web de gestion de stock destinée à un magasin de vêtements.

Elle permet de faciliter la gestion des produits, le suivi des quantités disponibles et l'organisation des opérations liées au stock.

## Collaboratrices

- Douae Farssi
- Ibtihal Fella

## Fonctionnalités

- Connexion et déconnexion des utilisateurs.
- Tableau de bord avec statistiques.
- Ajout, modification et suppression des vêtements.
- Recherche des vêtements.
- Gestion des catégories.
- Gestion des entrées et sorties de stock.
- Alertes en cas de stock faible.

## Technologies utilisées

- HTML
- CSS
- JavaScript
- PHP 8
- MySQL
- XAMPP

## Structure du projet

Le projet est organisé comme suit :

- `frontend/` : interface utilisateur et pages du site.
- `api/` : fichiers PHP liés aux échanges de données.
- `config/` : fichiers de configuration.
- `includes/` : connexion à la base de données et fonctions communes.
- `database.sql` : script de création de la base de données.

## Installation et exécution locale

1. Copier le dossier `GestionStock` dans `C:/xampp/htdocs/`.
2. Démarrer Apache et MySQL depuis XAMPP.
3. Importer le fichier `database.sql` dans phpMyAdmin.
4. Vérifier les paramètres de connexion dans `config/config.php`.
5. Créer un compte administrateur.
6. Ouvrir l'application dans le navigateur à l'adresse :

   `http://localhost/GestionStock/frontend/`

## Création du compte administrateur

Pour créer un mot de passe sécurisé, générer son hash à l'aide de PHP :

```bash
C:\xampp\php\php.exe -r "echo password_hash('VotreMotDePasse', PASSWORD_DEFAULT);"
```

Ensuite, ajouter un utilisateur dans la table `users` de la base de données en renseignant son nom d'utilisateur et le hash généré dans le champ `password_hash`.

## Hébergement

- Plateforme d'hébergement : InfinityFree.
- Application en ligne : lien à ajouter après le déploiement.

## Dépôt GitHub

[Consulter le projet StockDress sur GitHub](https://github.com/Douaefrs/GestionStock)
