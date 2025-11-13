# Plateforme de Paiement — Architecture Cible

## 1. Vue d'ensemble

L'application est découpée en trois blocs principaux :

- **Core API (`backend/`)** — service Express responsable de l'authentification, de la gestion des marchands, des transactions, des opérations (capture/refund) et des notifications. Il interagit avec PostgreSQL (données métiers) et MongoDB (journalisation des événements).
- **PSP Emulator (`backend/psp-emulator/`)** — microservice Express simulant un prestataire de services de paiement. Il reçoit les demandes de capture/remboursement, applique un délai configurable puis appelle les webhooks de la plateforme.
- **Frontoffice / Backoffice (`frontend/`)** — application Vue 3 (Composition API + Pinia + Vue Router) fournissant :
  - un portail admin (validation des marchands, suivi global),
  - un portail marchand (transactions, remboursements, gestion des credentials),
  - une page publique de paiement (workflow client).

Une couche « Event Bus » (SSE ou Socket.IO) sera exposée par la Core API pour propager en temps réel les changements de statut aux panneaux admin/marchand.

## 2. Modèle de données (PostgreSQL)

| Table | Attributs clés | Description |
|-------|----------------|-------------|
| `users` | `id`, `email`, `password_hash`, `role` (`admin`, `merchant`) | Comptes internes. Authentification JWT. |
| `merchants` | `id`, `company_name`, `kbis`, `contact_email`, `callback_url_success`, `callback_url_cancel`, `webhook_url`, `webhook_secret`, `status` (`pending`, `approved`, `rejected`), `owner_user_id` | Profils marchands et URLs de redirection. |
| `merchant_credentials` | `id`, `merchant_id`, `client_token`, `client_secret_hash`, `last_rotated_at`, `expires_at`, `is_active` | Couples d'identifiants utilisés par les marchands pour créer des transactions via l'API. Rotation sécurisée. |
| `transactions` | `id`, `public_id`, `merchant_id`, `reference`, `amount`, `currency`, `status` (`pending`, `awaiting_psp`, `succeeded`, `failed`, `cancelled`, `refunded`), `customer_info`, `billing_info`, `return_payload`, `created_at` | Ordres de paiement créés depuis l'API marchand. |
| `operations` | `id`, `transaction_id`, `type` (`capture`, `refund`), `status` (`pending`, `processing`, `succeeded`, `failed`), `amount`, `psp_operation_id`, `failure_reason`, `metadata`, `created_at` | Opérations synchrones/asynchrones associées à une transaction. |
| `webhook_notifications` | `id`, `merchant_id`, `payload`, `status` (`pending`, `delivered`, `failed`), `retry_count`, `last_error`, `created_at` | FiFo pour rejouer les notifications marchands. |
| `audit_logs` | `id`, `actor_id`, `actor_type`, `action`, `resource_type`, `resource_id`, `metadata`, `created_at` | Traçabilité des actions Backoffice. |

> Les colonnes JSON (`customer_info`, `billing_info`, `metadata`, `payload`) sont stockées avec le type `JSONB`.

### Journalisation MongoDB

Base `payments_events` avec les collections :

- `psp_events` : copie brute des webhooks reçus/soumis au PSP.
- `realtime_events` : traces des évènements poussés sur le canal temps réel (debug et playbacks).

## 3. Services & Modules Backend

```
backend/
  src/
    app.js                    // création de l'app Express (middlewares, routes)
    server.js                 // bootstrap & sockets
    config/                   // variables env, connexions Sequelize/Mongoose
    api/
      routes/                 // segmentation par domaine (auth, merchants, payments…)
      controllers/
      validators/             // schémas zod/yup pour sécuriser les payloads
    domain/
      models/                 // Sequelize
      repositories/           // abstractions DB
      services/               // logique métier
    integrations/
      pspClient.js            // client HTTP vers l'émulateur
      webhooks/
        pspWebhookHandler.js  // gestion des callbacks PSP
        merchantNotifier.js   // envoi + retry des webhooks marchands
    realtime/
      emitter.js              // Pub/Sub vers Socket.IO (ou SSE)
```

- **Authentification** : login JWT + refresh tokens, hash bcrypt, middleware d'autorisation (`requireRole('admin')`, `requireMerchant`…).
- **Sécurité API marchand** : signature HMAC sur `client_token` + `client_secret` (stocké haché). Les routes publiques `/api/v1/merchant/payments` utilisent un middleware `authenticateMerchantClient`.
- **Validation des entrées** : Zod/Joi exécuté dans le middleware de route.
- **Gestion des transactions** :
  1. Création par API : enregistre `pending`, crée une opération `capture` à `pending`, génère `public_id` et `payment_url`.
  2. Soumission client : la plateforme poste au PSP Emulator (`/psp/payments/capture`) et bascule en `awaiting_psp`.
  3. Webhook PSP : met à jour l'opération + transaction, pousse un évènement temps réel et queue une notification marchand.
- **Remboursements** : endpoint Backoffice/Marchand -> nouvelle opération `refund` -> appel PSP -> webhook retour.

## 4. PSP Emulator

```
backend/psp-emulator/
  src/
    server.js
    routes/
      payments.js     // capture
      refunds.js      // remboursement
    services/
      dispatcher.js   // gère le délai et la logique aléatoire succès/échec
    config/default.js
```

- Le service accepte les requêtes `POST /psp/payments` et `POST /psp/refunds` contenant `operationId`, `amount`, `currency`, `card` (mock).
- Il répond immédiatement `202 Accepted` puis, après `delayMs`, déclenche un `POST` vers l'URL fournie (`callbackUrl`) avec `status` (`succeeded`/`failed`) et une raison.
- Les délais et ratios de succès sont configurables (env ou query pour tests).

## 5. Temps réel & Notifications

- **Socket.IO** (canal `/ws`) alimenté par les services métiers (`realtime/emitter.js`). Les rooms suivent les identifiants (`admin`, `merchant:{id}`).
- **Notifications HTTP marchands** : file basée sur Postgres (`webhook_notifications`). Un worker périodique (`node-cron`) rejoue les notifications échouées (exponentiel backoff).

## 6. Frontend Vue 3

```
frontend/
  src/
    api/              // client axios + interceptors JWT
    stores/
      authStore.ts
      merchantStore.ts
      transactionsStore.ts
    router/
      guards.js       // redirection selon le rôle
    views/
      auth/LoginView.vue
      admin/...
      merchant/...
      payment/CheckoutView.vue
    components/
      charts/, tables/
```

- **Auth flow** : formulaire de login -> stockage token (cookie httpOnly ou pinia + storage).
- **Admin** : validation marchands, liste des transactions, indicateurs (volume, taux conversion).
- **Marchand** : dashboard transactions, outil de remboursement, rotation des credentials.
- **Payment page** : saisie CB fictive + feedback en temps réel.
- **SSE/Websocket** : abonnement dans les stores pour recevoir les mises à jour.

## 7. Tests & Outils

- **Tests backend** : Jest + Supertest (unitaires sur services, intégrations sur routes). Utilisation de `pg-mem` ou d'une base de test Docker.
- **Tests frontend** : Vitest + Vue Testing Library.
- **Tests contractuels** : collection REST (ThunderClient, Insomnia) documentée dans `docs/api-reference.md`.
- **CI locale** : script `npm run lint`, `npm run test` (backend + frontend).

## 8. Configuration & Déploiement

- **Docker Compose** orchestrant `backend`, `psp-emulator`, `frontend`, `postgres`, `mongo`, `redis` (optionnel pour Socket.IO adapter si besoin).
- Variables d'environnement centralisées (`.env.example`).
- Scripts npm :
  - Backend : `dev`, `start`, `migrate`, `seed`, `lint`, `test`.
  - PSP : `dev`, `start`.
  - Frontend : `dev`, `build`, `preview`, `lint`, `test`.

## 9. Roadmap d'implémentation

1. **Setup Infra** : configuration env, Docker, connexions DB, Socket.IO bootstrap.
2. **Auth & Marchands** : modèles, migrations, endpoints admin pour validation, rotation credentials.
3. **Transactions & Paiement** : API marchands, page paiement, communication PSP.
4. **Opérations** : remboursements, historique, statuts multiples.
5. **Notifications & Temps réel** : Webhooks marchands, SSE/Socket.IO, worker de retry.
6. **IU & KPI** : dashboards, graphiques, conversions.
7. **Tests & polish** : couverture, documentation API, automatisation.

Ce document servira de référence pour reconstruire la plateforme étape par étape conformément au périmètre fonctionnel fourni.
