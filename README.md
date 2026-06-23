# SuiviVaccination

## Description

**SuiviVaccination** est une solution web complète et professionnelle conçue pour la gestion des campagnes de vaccination, le suivi numérique des vaccins administrés et la prise de rendez-vous en ligne.

Le projet met en œuvre un backend robuste construit avec **Django REST Framework (DRF)** sécurisé par une authentification **JWT (JSON Web Token)** et des permissions d'accès strictes basées sur les rôles. L'interface utilisateur est développée avec **React.js** sous une esthétique sombre et moderne (glassmorphism) employant des dégradés néon vibrants pour une expérience premium.

---

## Fonctionnalités Principales

- **Authentification & Rôles :** Inscription des patients, connexion sécurisée par JWT, et habilitation selon 3 profils (Administrateur, Agent de santé, Patient).
- **Gestion des Stocks :** Décrémentation automatique des doses disponibles lors de chaque acte de vaccination, avec alertes visuelles de stock critique (seuil < 15).
- **Prise de Rendez-vous :** Sélection de centre, planification sur créneaux horaires, et validation stricte de la capacité maximale des séances et anti-doublon.
- **Rappels Intelligents :** Génération automatique de rappels à 21 jours pour les vaccins nécessitant plusieurs doses (ex: Pfizer, Moderna).
- **Carnet de Vaccination Numérique :** Timeline interactive individuelle, génération de pass vaccinal avec QR Code et mise en page optimisée pour l'impression physique.

---

## Stack Technique

- **Backend :** Django 6.x, Django REST Framework, djangorestframework-simplejwt, django-cors-headers, drf-spectacular (OpenAPI 3 / Swagger UI).
- **Base de données :** SQLite (par défaut pour le développement local) ou MySQL / PostgreSQL (supportés via variables d'environnement).
- **Frontend :** React 19, Vite, Axios (avec gestion de refresh token silencieux), Lucide React.

---

## Installation et Lancement

### 1. Cloner le projet

```bash
git clone https://github.com/MATYMBAYE/SuiviVaccination.git
cd SuiviVaccination
```

### 2. Configuration du Backend

```bash
cd backend
# Créer l'environnement virtuel
python -m venv .venv
# Activer l'environnement virtuel (Windows)
.venv\Scripts\activate
# Installer les dépendances
pip install -r requirements.txt
# (Alternative sans fichier requis : pip install django djangorestframework djangorestframework-simplejwt django-cors-headers drf-spectacular django-environ)

# Initialiser le fichier de configuration locale .env
copy .env.example .env (ou créer manuellement un fichier .env dans backend/ avec DEBUG=True)

# Appliquer les migrations
python manage.py migrate

# Peupler la base de données avec les données de démonstration
python manage.py seed_data

# Lancer le serveur Django
python manage.py runserver
```

L'API et la documentation Swagger seront accessibles sur :
- **Documentation API (Swagger UI) :** [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)
- **Schéma OpenAPI :** [http://localhost:8000/api/schema/](http://localhost:8000/api/schema/)

---

### 3. Configuration du Frontend

Ouvrez un nouveau terminal :

```bash
cd frontend
# Installer les modules Node
npm install
# Lancer le serveur de développement Vite
npm run dev
```

L'application React se lancera sur : [http://localhost:5173/](http://localhost:5173/)

---

## Variables d'Environnement (Fichier `.env` dans `backend/`)

```env
SECRET_KEY=django-insecure-votre-cle-secrete
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOW_ALL_ORIGINS=True

# Facultatif - Pour MySQL / PostgreSQL (SQLite par défaut)
# DATABASE_URL=mysql://db_user:db_password@127.0.0.1:3306/suivivaccination
```

---

## Liste des Endpoints de l'API

### Authentification & Utilisateurs
- `POST /api/auth/register/` : Inscription d'un nouveau patient (crée automatiquement son carnet).
- `POST /api/auth/login/` : Connexion, génère les tokens Access & Refresh et retourne les infos du profil.
- `POST /api/auth/refresh/` : Rafraîchit le token d'accès.
- `GET /api/users/` : Liste les utilisateurs (Admin voit tout, Agent voit les patients, Patient se voit lui-même).
- `GET /api/users/{id}/` : Détail d'un utilisateur.
- `PUT/PATCH /api/users/{id}/` : Modifier un utilisateur.
- `DELETE /api/users/{id}/` : Supprimer un compte (Admin uniquement).

### Vaccins & Centres
- `GET/POST/PUT/DELETE /api/vaccines/` : CRUD des vaccins (Ecriture : Admin, Lecture : Tous authentifiés).
- `GET/POST/PUT/DELETE /api/centers/` : CRUD des centres de santé (Ecriture : Admin, Lecture : Tous authentifiés).

### Séances (Séances de vaccination)
- `GET/POST/PUT/DELETE /api/seances/` : CRUD des séances de vaccination (Ecriture : Admin/Agent, Lecture : Tous authentifiés).

### Rendez-vous
- `GET/POST/PUT/DELETE /api/appointments/` : Gestion des rendez-vous (Les patients ne voient et ne gèrent que les leurs).

### Vaccinations, Carnets & Rappels
- `GET/POST /api/vaccinations/` : Consulter et enregistrer un acte de vaccination (Ecriture : Admin/Agent).
- `GET /api/carnets/` : Consulter les carnets (Admin/Agent voient tout).
- `GET /api/carnets/me/` : Consulter son propre carnet vaccinal (Patient uniquement).
- `GET/POST /api/reminders/` : Consulter et créer des rappels.
- `POST /api/reminders/{id}/mark-realised/` : Marquer un rappel comme réalisé.

### Tableau de bord
- `GET /api/dashboard/` : Calcule et distribue les KPIs pertinents dynamiquement selon le rôle de l'utilisateur connecté.

---

## Comptes de Démonstration

Pour tester l'application directement avec les données pré-peuplées par `seed_data` :

### 🔐 Administrateur
- **Email :** `admin@test.com`
- **Mot de passe :** `admin123`

### 🏥 Agent de Santé
- **Email :** `agent@test.com`
- **Mot de passe :** `agent123`

### 👤 Patient
- **Email :** `patient@test.com`
- **Mot de passe :** `patient123`

---

## Auteur

Développé par **Maty MBAYE** pour l'évaluation Django REST Framework & React.js.
