# eKiosque Partenaires - Plateforme de Lecture Numérique

![Langage](https://img.shields.io/badge/language-TypeScript-blue.svg) ![Framework Backend](https://img.shields.io/badge/backend-NestJS-red.svg) ![Framework Frontend](https://img.shields.io/badge/frontend-Next.js-black.svg) ![Database](https://img.shields.io/badge/database-PostgreSQL-blue.svg)

Ce dépôt contient l'application full-stack pour la plateforme "eKiosque Partenaires". Le projet est organisé en **monorepo**, contenant le backend et le frontend dans un seul et même dépôt pour une gestion simplifiée.

## Table des Matières

1.  [Concept du Projet](#concept-du-projet)
2.  [Architecture](#architecture)
3.  [Prérequis](#prérequis)
4.  [Installation](#installation)
5.  [Lancement de l'Environnement de Développement](#lancement-de-lenvironnement-de-développement)
6.  [Utilisation](#utilisation)
7.  [Scripts Utiles](#scripts-utiles)

## Concept du Projet

La plateforme "eKiosque Partenaires" met en place un système innovant de points de lecture numériques. Des QR codes dynamiques, installés dans des lieux fréquentés (gares, hôtels, cafés), permettent aux visiteurs d'accéder gratuitement à une sélection de journaux et magazines pour une durée limitée.

-   **Pour eKiosque :** Acquisition de nouveaux utilisateurs et augmentation de la notoriété.
-   **Pour les Partenaires :** Offre d'un service à valeur ajoutée pour leurs clients.
-   **Pour les Visiteurs :** Accès gratuit et instantané à la presse sur leur smartphone.

## Architecture

Le projet est une application full-stack découplée :

-   **`/backend`** : Une API REST robuste construite avec **NestJS** (Node.js, TypeScript). Elle gère toute la logique métier, l'authentification, les autorisations et la communication avec les bases de données.
    -   **Base de données principale :** PostgreSQL
    -   **Cache et sessions :** Redis
    -   **ORM :** TypeORM
    -   **Sécurité :** Passport.js avec stratégies JWT et Clé d'API.

-   **`/frontend`** : Une Single Page Application (SPA) moderne et réactive construite avec **Next.js** (React, TypeScript). Elle consomme l'API backend pour construire toutes les interfaces utilisateur.
    -   **Gestion d'état :** Zustand
    -   **Appels API :** Axios
    -   **Composants UI :** shadcn/ui & Tailwind CSS
    -   **Formulaires :** React Hook Form

## Prérequis

Avant de commencer, assurez-vous d'avoir les outils suivants installés sur votre machine :

-   [Node.js](https://nodejs.org/) (version 18 ou supérieure)
-   [PostgreSQL](https://www.postgresql.org/download/) (ou [Docker](https://www.docker.com/products/docker-desktop/))
-   [Redis](https://redis.io/docs/getting-started/installation/) (ou Docker)
-   Un gestionnaire de paquets : `npm` (inclus avec Node.js)

## Installation

Suivez ces étapes pour installer les dépendances pour le backend et le frontend.

1.  **Clonez le dépôt :**
    ```bash
    git clone https://github.com/VOTRE_NOM_UTILISATEUR/ekiosque-monorepo.git
    cd ekiosque-monorepo
    ```

2.  **Installez les dépendances du Backend :**
    ```bash
    cd backend
    npm install
    cd .. 
    ```

3.  **Installez les dépendances du Frontend :**
    ```bash
    cd frontend
    npm install
    cd ..
    ```

## Lancement de l'Environnement de Développement

Pour utiliser l'application, vous devez lancer les bases de données, le backend, et le frontend.

**1. Lancer les Services de Base (PostgreSQL & Redis)**

La méthode la plus simple est d'utiliser Docker. Si vous ne l'avez pas, assurez-vous que vos services PostgreSQL et Redis locaux sont démarrés.

*Si vous utilisez Docker, vous pouvez créer un fichier `docker-compose.yml` à la racine pour simplifier ce processus.*

**2. Configurer les Fichiers d'Environnement**

Des fichiers d'exemple sont fournis. Copiez-les et remplissez les valeurs si nécessaire.

-   **Pour le Backend :**
    ```bash
    cd backend
    cp .env.example .env 
    ```
    *(Note : Le fichier `.env` par défaut est déjà configuré pour une utilisation locale).*

-   **Pour le Frontend :**
    ```bash
    cd frontend
    cp .env.local.example .env.local
    ```
    *(Note : Le fichier `.env.local` par défaut est déjà configuré pour pointer vers le backend local).*

**3. Lancer les Serveurs de Développement**

Ouvrez **deux terminaux séparés** à la racine du projet (`ekiosque-monorepo`).

-   **Dans le premier terminal, lancez le Backend :**
    ```bash
    cd backend
    npm run start:dev
    ```
    Le backend sera accessible sur `http://localhost:3000`.

-   **Dans le second terminal, lancez le Frontend :**
    ```bash
    cd frontend
    npm run dev
    ```
    Le frontend sera accessible sur `http://localhost:3001`.

## Utilisation

Une fois les deux serveurs lancés, vous pouvez utiliser l'application :

1.  **Accédez à l'application** en ouvrant votre navigateur à l'adresse : `http://localhost:3001`.

2.  **Premier Démarrage (Seeding) :** Au premier lancement, le backend crée automatiquement un utilisateur Administrateur.
    -   **Email :** `admin@ekiosque.com`
    -   **Mot de passe :** `admin123`

3.  **Flux d'Utilisation :**
    -   Connectez-vous en tant qu'admin.
    -   Créez un utilisateur Partenaire, des publications, des packs.
    -   Créez un Établissement et associez-le au partenaire.
    -   Créez un Abonnement pour lier le partenaire à un pack.
    -   Déconnectez-vous et reconnectez-vous en tant que partenaire pour voir son dashboard.
    -   Accédez à la page Kiosque de l'établissement pour simuler le flux visiteur.

## Scripts Utiles (Backend)

Depuis le dossier `/backend`, vous pouvez utiliser les scripts suivants pour la gestion de la base de données.

-   **Générer une migration :**
    *Après avoir modifié une entité, générez une migration pour capturer le changement.*
    ```bash
    npm run migration:generate -- src/migrations/NomDeVotreMigration
    ```

-   **Exécuter les migrations :**
    *Applique les migrations en attente sur la base de données.*
    ```bash
    npm run migration:run
    ```

-   **Lancer les tests de bout en bout :**
    *Exécute les tests d'intégration contre une base de données de test.*
    ```bash
    npm run test:e2e
    ```