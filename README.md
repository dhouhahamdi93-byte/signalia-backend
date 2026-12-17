# SignalIA — Backend
SignalIA est un back-office de modération des signalements.  
Il permet de centraliser les signalements, de les consulter et de les traiter (accepter ou rejeter) avec une justification.  
L’API expose également une authentification par rôles et un journal d’audit des actions.

## Stack technique

- **Node.js** (Express)
- **MongoDB** (Mongoose)
- **Authentification** : JWT (`jsonwebtoken`) + hachage des mots de passe (`bcryptjs`)

## Prérequis

- [Node.js](https://nodejs.org/) (v22 recommandé)
- [MongoDB](https://www.mongodb.com/try/download/community) installé et lancé en local

## Installation et démarrage

1. Installer les dépendances :

```powershell
npm install
```

2. Créer le fichier d’environnement à partir de l’exemple, puis adapter les valeurs si besoin :

```powershell
Copy-Item .env.example .env
```

3. Créer les comptes de test (admin et modérateur) à partir des variables du fichier `.env` :

```powershell
npm run seed
```

4. Démarrer le serveur :

```powershell
npm start
```

L’API est disponible par défaut sur `http://localhost:3000` (selon la variable `PORT`).

## Routes de l’API

| Méthode | Route | Description | Accès |
|---|---|---|---|
| `GET` | `/api/health` | Vérifier que l’API fonctionne | Public |
| `POST` | `/api/auth/login` | Se connecter et obtenir un token JWT | Public |
| `GET` | `/api/auth/me` | Récupérer l’utilisateur connecté | Authentifié (token) |
| `POST` | `/api/signalements` | Créer un signalement | Public |
| `GET` | `/api/signalements` | Lister les signalements | `admin`, `moderateur` |
| `GET` | `/api/signalements/:id` | Consulter un signalement | `admin`, `moderateur` |
| `PUT` | `/api/signalements/:id` | Modifier / traiter un signalement (justification obligatoire pour accepter ou rejeter) | `admin`, `moderateur` |
| `DELETE` | `/api/signalements/:id` | Supprimer un signalement | `admin` |
| `GET` | `/api/audit` | Consulter le journal d’audit | `admin` |

## Sécurité

- **JWT** : les routes protégées exigent un token Bearer signé (`JWT_SECRET`, durée configurable via `JWT_EXPIRES_IN`).
- **Mots de passe hachés** : les mots de passe sont hachés avec `bcryptjs` et ne sont jamais renvoyés par l’API.
- **Rôles** : contrôle d’accès par rôle (`admin`, `moderateur`) selon les routes.
- **Journal d’audit** : les actions importantes (connexion, création, modification/décision, suppression) sont enregistrées.
- **Aucun secret versionné** : le fichier `.env` est ignoré par Git ; seules des valeurs d’exemple sont présentes dans `.env.example`.

## Feuille de route

- Analyse IA assistée pour aider au tri des signalements (la décision finale reste humaine).
- Frontend Angular.
- Tableau de bord.

## Scripts disponibles

- `npm start` : démarre le serveur.
- `npm run dev` : démarre le serveur avec rechargement automatique.
- `npm run seed` : crée/met à jour les comptes de test (admin et modérateur).
