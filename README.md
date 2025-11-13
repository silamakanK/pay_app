# Plateforme de Paiement — Projet Étudiant

Cette monorepo contient une plateforme de paiement modulaire qui illustre la mise en place d'un PSP (Payment Service Provider) avec backoffice administrateur, portail marchand et page de paiement publique.

## Architecture

```
pay_app/
├─ backend/                # API principale (Express + Sequelize + Mongo)
│  ├─ src/
│  │  ├─ app.js           # déclaration de l'app Express
│  │  ├─ server.js        # bootstrap (PostgreSQL + Mongo + Socket/SSE)
│  │  ├─ config/          # variables d'env, connexions
│  │  ├─ controllers/     # auth, marchands, payments, webhooks…
│  │  ├─ routes/          # routes REST (auth, admin, merchant, payments…)
│  │  ├─ services/        # logique métier (transactions, credentials…)
│  │  ├─ integrations/    # client PSP
│  │  └─ realtime/        # bus d'évènements (SSE)
│  ├─ models/             # modèles Sequelize (users, merchants, transactions…)
│  ├─ tests/              # tests Node (--test)
│  └─ psp-emulator/       # microservice Express simulant le PSP
└─ frontend/              # UI Vue 3 (admin, marchand, paiement)
```

## Prérequis

- Node.js ≥ 18
- PostgreSQL (local : `postgres/postgres`)
- MongoDB (optionnel pour la journalisation mais conseillé)

Nous recommandons d'utiliser Docker Compose pour orchestrer les services (non fourni par défaut).

## Backend

### Installation

```bash
cd backend
npm install
cp .env.example .env
# adapter les variables (Postgres, Mongo, URLs…)
```

Variables principales :

- `PORT` : port de l'API (par défaut `3001`)
- `CLIENT_URL` : URL du frontend (CORS)
- `PLATFORM_BASE_URL` : URL publique de l'API (utilisé par le PSP pour les callbacks)
- `JWT_SECRET` : secret JWT
- `ADMIN_BOOTSTRAP_TOKEN` : jeton permettant de créer le premier compte admin via `/api/v1/auth/bootstrap`
- `DB_*` : configuration PostgreSQL
- `MONGO_URI` : MongoDB pour journaliser les évènements PSP
- `PSP_BASE_URL` & `PSP_CALLBACK_SECRET` : configuration de l'émulateur PSP

### Démarrage

1. Lancer Postgres & Mongo
2. Démarrer l'API :

```bash
npm run dev
```

Au premier lancement, `sequelize.sync()` créera les tables.

### Création du compte admin

```bash
curl -X POST http://localhost:3001/api/v1/auth/bootstrap \
  -H 'Content-Type: application/json' \
  -d '{
    "email": "admin@example.com",
    "password": "changeme",
    "token": "<ADMIN_BOOTSTRAP_TOKEN>"
  }'
```

### Flux marchand

1. Un marchand s'enregistre via `POST /api/v1/public/merchants`
2. L'admin valide (ou rejette) dans le backoffice (`PATCH /api/v1/admin/merchants/:id/status`)
3. Une rotation de credentials génère `client_token` + `client_secret`
4. Le marchand crée une transaction via l'API credentials (`POST /api/v1/merchant-api/transactions`)
5. L'acheteur paie via la page `/checkout/:slug`
6. Le PSP émulé notifie le backend (`/api/v1/webhooks/psp`) → mise à jour transaction/opération → notification marchand → push SSE
7. Les remboursements s'initient via `POST /api/v1/merchant/transactions/:id/refunds`

### Tests

Un pack de tests de base est fourni (utilise le runner natif `node:test`):

```bash
npm test
```

Complétez avec des tests métier (Jest/Supertest) pour les flux critiques.

## PSP Emulator

```bash
cd backend/psp-emulator
node server.js
```

Endpoints :

- `POST /psp/payments` : capture
- `POST /psp/refunds` : remboursements

Les callbacks sont envoyés vers `PLATFORM_BASE_URL/api/v1/webhooks/psp` après un délai configuré (`PSP_DELAY_MS`).

## Frontend (Vue 3)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Fonctionnalités :

- **Login** (admin/marchand)
- **Admin** : liste et validation des marchands, récupération des credentials générés
- **Marchand** : dashboard, transactions (avec mise à jour temps réel via SSE), remboursement, rotation d'identifiants
- **Checkout** : page de paiement publique

`VITE_API_BASE_URL` doit pointer vers l'API (`http://localhost:3001/api/v1`).

## Notifications & Temps Réel

- Notifications marchands : envoi HTTP signé (HMAC SHA-256), stockage dans `webhook_notifications` (retry à implémenter via cron/worker)
- SSE : endpoint `/api/v1/realtime/events?token=<jwt>` → utilisé par le frontend pour appliquer les changements en direct

## Roadmap (extensions possibles)

- Ajouter un worker de retry pour les webhooks marchands (ex. node-cron + backoff)
- Remplacer SSE par Socket.IO + Redis adapter si montée en charge
- Gestion fine des statuts transaction (partiel, dispute…)
- Tests intégration backend (Supertest) et e2e front (Cypress)
- Docker Compose pour automatiser Postgres/Mongo/PSP/Frontend/Backend

Bonne reconstruction !
