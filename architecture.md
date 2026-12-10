# Rakt-Setu System Architecture

Rakt-Setu is a **3-tier, database-first blood donation and emergency coordination platform** connecting **Donors**, **Hospitals**, and **Blood Banks** with centralized inventory tracking, deterministic compatibility matching, atomic reservation guarantees, and ACID-transactional requisition workflows.

---

## 1. High-Level System Overview

```mermaid
flowchart TB
    subgraph Client["Client Presentation Layer"]
        ReactSPA["React 18 + Vite SPA (client/)"]
        StaticPortal["Static HTML5 / Vanilla JS Portal (public/)"]
    end

    subgraph Gateway["Deployment & Routing"]
        ViteProxy["Vite Dev Proxy (/api -> :5000)"]
        Vercel["Vercel Serverless (vercel.json -> api/index.js)"]
    end

    subgraph Backend["Application and API Layer (server/src/)"]
        Security["Security Pipeline: Helmet CSP, CORS, Rate Limit, CSRF"]
        AuthRBAC["Auth and RBAC: HttpOnly JWT, tokenVersion, Role and Facility Isolation"]
        Routes["Express REST Routes: /api/auth, /donors, /inventory, /requests, /hospitals, /documents"]
        Services["Domain Services: matching.service, transactionHelper, documentToken, storage.adapter"]
    end

    subgraph Data["Authoritative Data and Storage Layer"]
        Mongo["MongoDB via Mongoose ODM (raktsetu): 7 Core Models"]
        Storage["File Storage: Local Disk (server/src/uploads) or S3 / Cloudflare R2"]
    end

    ReactSPA --> ViteProxy --> Security
    ReactSPA --> Vercel --> Security
    StaticPortal --> Security
    Security --> AuthRBAC --> Routes --> Services
    Services --> Mongo
    Services --> Storage
```

### Key Architectural Principles
1. **Database-First Authoritative State:** MongoDB (`raktsetu`) is the single source of truth. Legacy client-side storage keys (`rs_users_store`, `rs_jwt_token`, etc.) are actively purged on initialization (`purgeLegacyStorage` in [storage.js](file:///c:/Users/mitta/Rakt-Setu/client/src/utils/storage.js)), restricting `localStorage` strictly to non-sensitive UI preferences (`rs_pref_*`).
2. **Fail-Closed Concurrency & ACID Guarantees:** Blood unit reservations use atomic conditional updates, while multi-document state transitions (request dispatch/fulfillment/cancellation and appointment completion) execute inside MongoDB replica-set transactions via [transactionHelper.js](file:///c:/Users/mitta/Rakt-Setu/server/src/utils/transactionHelper.js).
3. **Zero-Trust Security & Role Isolation:** Authentication defaults to `HttpOnly`, `SameSite=Lax` JWT cookies (`rs_jwt_token`) backed by `tokenVersion` revocation, defense-in-depth CSRF checks, strict RBAC, and facility-level isolation.
4. **Dual Runtime Compatibility:** The Express app ([app.js](file:///c:/Users/mitta/Rakt-Setu/server/src/app.js)) runs both as a long-lived Node HTTP server ([server.js](file:///c:/Users/mitta/Rakt-Setu/server/src/server.js)) and as a Vercel serverless function ([api/index.js](file:///c:/Users/mitta/Rakt-Setu/api/index.js)) with cached MongoDB connection pooling ([db.js](file:///c:/Users/mitta/Rakt-Setu/server/src/config/db.js)).

---

## 2. Repository Structure

| Directory / File | Responsibility |
| :--- | :--- |
| [api/index.js](file:///c:/Users/mitta/Rakt-Setu/api/index.js), [server/api/index.js](file:///c:/Users/mitta/Rakt-Setu/server/api/index.js) & [vercel.json](file:///c:/Users/mitta/Rakt-Setu/vercel.json) | Vercel serverless entrypoints routing `/api/(.*)` in `bom1` region to the Express app. |
| [client/](file:///c:/Users/mitta/Rakt-Setu/client/package.json) | React 18 + Vite SPA frontend (`react-router-dom` v6, Vitest + Testing Library). |
| [public/](file:///c:/Users/mitta/Rakt-Setu/public/index.html) | Multi-page HTML5 / CSS3 / Vanilla ES6+ static portal served by Express when static serving is enabled. |
| [server/src/](file:///c:/Users/mitta/Rakt-Setu/server/src/app.js) | Express REST API, middleware pipeline, Mongoose models, controllers, and domain services. |
| [server/tests/](file:///c:/Users/mitta/Rakt-Setu/server/tests/runAllTests.js) | Automated backend test suites covering auth, RBAC, MongoDB, Multer, regression, hardening, and serverless compatibility. |

---

## 3. Client Presentation Layer (`client/` & `public/`)

The primary modern frontend lives in `client/` as a React 18 Single-Page Application built with Vite ([vite.config.js](file:///c:/Users/mitta/Rakt-Setu/client/vite.config.js)). In local development, Vite proxies `/api` requests to `http://localhost:5000`. A parallel static HTML5/Vanilla JS portal also exists in `public/` and is served directly by Express when `NODE_ENV !== 'production'` or `SERVE_STATIC=true`.

### 3.1 Application Shell, Styling Isolation & Context Providers
Defined in [App.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/App.jsx) and [main.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/main.jsx):
- **`AuthProvider`** ([AuthContext.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/context/AuthContext.jsx)): Hydrates the active session on boot via `GET /api/auth/me`, normalizes user roles/facility metadata ([session.js](file:///c:/Users/mitta/Rakt-Setu/client/src/utils/session.js)), purges legacy storage keys, and wires a global `401` unauthorized handler.
- **`ToastProvider`** ([ToastContext.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/context/ToastContext.jsx)) & **`ConfirmDialogProvider`** ([ConfirmDialogContext.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/context/ConfirmDialogContext.jsx)): Global transient notifications and confirmation modals.
- **Theme Isolation & Print Engine:** [main.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/main.jsx) loads the 7 portal stylesheets in cascade order followed by [theme-isolation.css](file:///c:/Users/mitta/Rakt-Setu/client/src/styles/theme-isolation.css), keeping the dark landing palette (`body.rs-landing-body`) isolated from light-mode portal/auth views. Client-side donor passes, slips, and reports are generated via [printEngine.js](file:///c:/Users/mitta/Rakt-Setu/client/src/utils/printEngine.js).

### 3.2 Routing & Role-Portal Mapping
Configured in [AppRouter.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/routes/AppRouter.jsx), [ProtectedRoute.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/routes/ProtectedRoute.jsx), and [PublicOnlyRoute.jsx](file:///c:/Users/mitta/Rakt-Setu/client/src/routes/PublicOnlyRoute.jsx):
- Legacy `.html` routes (e.g., `/donor/dashboard.html`) automatically redirect to clean SPA paths.
- Role names are mapped bidirectionally between backend roles and frontend portals ([session.js](file:///c:/Users/mitta/Rakt-Setu/client/src/utils/session.js)):

| Backend Role (`User.role`) | Frontend Portal Role | Portal Base Path | Layout & Navigation |
| :--- | :--- | :--- | :--- |
| `DONOR` | `DONOR` | `/donor/*` | [PortalLayout](file:///c:/Users/mitta/Rakt-Setu/client/src/layouts/PortalLayout.jsx) (`Sidebar`, `Topbar`, `MobileBottomNav`) |
| `HOSPITAL_STAFF` | `HOSPITAL` | `/hospital/*` | [PortalLayout](file:///c:/Users/mitta/Rakt-Setu/client/src/layouts/PortalLayout.jsx) |
| `ADMIN` | `BLOOD_BANK` | `/blood-bank/*` | [PortalLayout](file:///c:/Users/mitta/Rakt-Setu/client/src/layouts/PortalLayout.jsx) |
| `SUPER_ADMIN` | `SUPER_ADMIN` | All portals (defaults to `/blood-bank/dashboard`) | Universal oversight bypass in `ProtectedRoute` |

### 3.3 Unified REST API Client
[client/src/services/api.js](file:///c:/Users/mitta/Rakt-Setu/client/src/services/api.js) exposes domain-grouped clients (`auth`, `donor`, `inventory`, `requests`, `hospitals`, `documents`, `bloodBank`, `donors`, `health`) with:
- `credentials: 'include'` for automatic `HttpOnly` cookie transmission.
- `X-Requested-With: 'XMLHttpRequest'` header on all requests for CSRF validation.
- Ephemeral in-memory Bearer token cache (`_inMemoryAuthToken`) as a secondary fallback (never persisted to `localStorage`).
- Automatic `Content-Type: application/json` omission for `FormData` payloads so the browser sets multipart boundaries for Multer uploads.

---

## 4. Application & API Layer (`server/src/`)

### 4.1 Express Middleware Execution Pipeline
In [server/src/app.js](file:///c:/Users/mitta/Rakt-Setu/server/src/app.js), every incoming request flows through an ordered security and operational pipeline:

1. **Security Headers (`helmet`):** Configures Content Security Policy (`default-src 'self'`, `object-src 'none'`, `frame-src 'none'`, `unsafe-eval` disallowed) while allowing `data:`/`blob:` images for generated donor passes/certificates.
2. **CORS Allowlist:** Permits configured `CORS_ORIGIN` values in production, plus localhost/loopback origins in non-production, with `credentials: true`.
3. **Rate Limiting (`express-rate-limit`):**
   - Global `/api` limiter: 500 requests per 15 minutes (10,000 in `NODE_ENV=test`).
   - Auth endpoints (`/api/auth/login`, `/api/auth/register`): 30 attempts per 15 minutes.
4. **Cookie Parser & Body Parsers:** Zero-dependency cookie parser populating `req.cookies`, plus `express.json` / `express.urlencoded` with a `10mb` limit.
5. **Anti-CSRF Middleware ([csrf.middleware.js](file:///c:/Users/mitta/Rakt-Setu/server/src/middleware/csrf.middleware.js)):** Evaluates state-mutating methods (`POST`, `PUT`, `PATCH`, `DELETE`) when `rs_jwt_token` cookie auth is present:
   - Blocks simple HTML form submissions (`application/x-www-form-urlencoded`, `text/plain`).
   - Enforces strict `Origin` / `Referer` allowlist matching in production.
   - Requires a custom preflight/header (`X-Requested-With`, `X-CSRF-Token`, `application/json`, or `multipart/form-data`) if `Origin`/`Referer` headers are stripped.
   - Validates double-submit `X-CSRF-Token` against `rs_csrf_token` cookie when present.
6. **Health Check & Serverless DB Readiness (`ensureDbConnected`):** `/api/health` reports DB connection state and uptime; all `/api/*` routes await `connectDB()` before entering route handlers.
7. **Authentication & RBAC:**
   - [auth.middleware.js](file:///c:/Users/mitta/Rakt-Setu/server/src/middleware/auth.middleware.js): Extracts JWT from `rs_jwt_token` cookie (primary) or `Authorization: Bearer` header (fallback), validates signature via [jwt.js](file:///c:/Users/mitta/Rakt-Setu/server/src/config/jwt.js) (enforcing a >=32-char non-default `JWT_SECRET` in production), loads `User` without password, and verifies `decoded.tokenVersion === user.tokenVersion` so logouts revoke prior tokens.
   - [role.middleware.js](file:///c:/Users/mitta/Rakt-Setu/server/src/middleware/role.middleware.js): `authorizeRoles`, `enforceDonorOwnership`, and `enforceHospitalIsolation`.
8. **Centralized Error Handler ([error.middleware.js](file:///c:/Users/mitta/Rakt-Setu/server/src/middleware/error.middleware.js)):** Normalizes Mongoose `CastError` (400), `ValidationError` (400), duplicate key `11000` (409), JWT errors (401), CORS rejections (403), and `DatabaseTransactionError` (503) into a unified JSON envelope via [responseHelper.js](file:///c:/Users/mitta/Rakt-Setu/server/src/utils/responseHelper.js).

### 4.2 API Route Surface

| Mount Path | Router File | Core Capabilities & Access Rules |
| :--- | :--- | :--- |
| `/api/auth` | [auth.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/auth.routes.js) | `POST /register` (blocks `SUPER_ADMIN` self-registration, maps `HOSPITAL` -> `HOSPITAL_STAFF` and `BLOOD_BANK` -> `ADMIN`), `POST /login` (optional `expectedRole` portal check, role-scoped profile sanitization), `GET /me`, `POST /logout` (verifies token ignoring expiration, increments `tokenVersion`, and clears cookie). |
| `/api/donors` | [donor.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/donor.routes.js) | Donor profile/vitals (`DONOR`), donation history, appointment booking/cancellation, staff appointment completion (`HOSPITAL_STAFF`, `ADMIN`, `SUPER_ADMIN`), donor directory, and donor document/photo uploads. |
| `/api/inventory` | [inventory.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/inventory.routes.js) | Inventory search & 8-group stock aggregation (`ADMIN`, `SUPER_ADMIN`, `HOSPITAL_STAFF`), atomic unit reservation (`POST /:id/reserve`), and unit CRUD (`ADMIN`, `SUPER_ADMIN`). |
| `/api/requests` | [request.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/request.routes.js) | Blood requisition lifecycle (`Pending` -> `Approved` -> `Dispatched` / `Fulfilled` / `Rejected` / `Cancelled`), compatibility matching (`GET /:id/match`), with hospital isolation for `HOSPITAL_STAFF` and dispatch restricted to admins. |
| `/api/hospitals`, `/api/bloodbanks`, `/api/bloodbank` | [hospital.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/hospital.routes.js) | Public facility directory & verified emergency network stock, facility profile/inventory updates (facility-isolated for `HOSPITAL_STAFF`), and facility regulatory document management. |
| `/api/documents` | [document.routes.js](file:///c:/Users/mitta/Rakt-Setu/server/src/routes/document.routes.js) | Universal upload, photo upload, listing, deletion, single-use access token minting (`POST /:id/token`), and authenticated/token-scoped file streaming. |

---

## 5. Core Domain Workflows & Services

### 5.1 Atomic Inventory Reservation & Transactional Requisition Lifecycle

```mermaid
sequenceDiagram
    participant H as Hospital Staff
    participant BB as Blood Bank Admin
    participant API as Express Controllers
    participant Match as matching.service.js
    participant DB as MongoDB (Replica Set)

    H->>API: POST /api/requests (bloodGroup, unitsRequired, urgency)
    API->>DB: Create Request (status: Pending)
    H->>API: GET /api/requests/:id/match
    API->>DB: Query available, unexpired compatible BloodUnits
    API->>Match: rankCompatibleUnits(units, bloodGroup)
    Match-->>H: Scored units (Exact Match +100, proximity, shelf life)

    H->>API: POST /api/inventory/:id/reserve { requestId }
    API->>DB: findOneAndUpdate({ _id, status: "available" }, { status: "reserved" })
    Note over API,DB: Atomic conditional write prevents double-booking (409 on race)

    BB->>API: PUT /api/requests/:id/status { status: "Dispatched" }
    API->>DB: executeWithTransaction()
    DB->>DB: Update reserved BloodUnits -> "used"
    DB->>DB: Update Request -> "Dispatched" + append timeline
    Note over API,DB: Rolls back completely if any step fails; returns 503 if standalone DB
```

- **Compatibility & Ranking Engine ([matching.service.js](file:///c:/Users/mitta/Rakt-Setu/server/src/services/matching.service.js)):** Resolves compatible donor RBC/Whole Blood groups via `COMPATIBILITY_RULES` (e.g., `O-` universal donor, `AB+` universal recipient) and scores available, unexpired `BloodUnit` records by exact blood group match (`+100` vs `+50` alternate), facility distance (`max(0, 50 - distance * 5)`), and remaining shelf life (`min(20, daysToExpiry)`).
- **Transaction Safety ([transactionHelper.js](file:///c:/Users/mitta/Rakt-Setu/server/src/utils/transactionHelper.js)):** Verifies `ReplicaSetWithPrimary`, `ReplicaSetNoPrimary`, or `Sharded` topology before executing multi-document mutations (`Dispatched`, `Fulfilled`, `Cancelled` in [request.controller.js](file:///c:/Users/mitta/Rakt-Setu/server/src/controllers/request.controller.js) and `completeAppointment` in [donor.controller.js](file:///c:/Users/mitta/Rakt-Setu/server/src/controllers/donor.controller.js)). Standalone deployments fail explicitly with HTTP `503 DatabaseTransactionError` rather than executing non-atomic partial writes.

### 5.2 Document Upload, Validation & Scoped Access Pipeline
1. **Upload Filtering ([upload.middleware.js](file:///c:/Users/mitta/Rakt-Setu/server/src/middleware/upload.middleware.js)):** Accepts `document`, `file`, or `photo` fields up to `MAX_FILE_SIZE_MB` (default 5MB), validates extensions (`.jpg`, `.jpeg`, `.png`, `.webp`, `.pdf`) and MIME types, assigns a collision-resistant filename (`<timestamp>-<16-hex>.<ext>`), and verifies file **magic bytes** (`FF D8 FF`, `89 50 4E 47`, `RIFF....WEBP`, `%PDF`) before passing control to [document.controller.js](file:///c:/Users/mitta/Rakt-Setu/server/src/controllers/document.controller.js). In `NODE_ENV=production`, uploads require cloud storage credentials (`isCloudConfigured()`).
2. **Storage Abstraction ([storage.adapter.js](file:///c:/Users/mitta/Rakt-Setu/server/src/services/storage.adapter.js)):** Supports `local` disk (`server/src/uploads`) and S3-compatible object storage (`s3` / `r2` via `@aws-sdk/client-s3`).
3. **Path Containment & Access Control ([document.controller.js](file:///c:/Users/mitta/Rakt-Setu/server/src/controllers/document.controller.js), [documentToken.js](file:///c:/Users/mitta/Rakt-Setu/server/src/utils/documentToken.js)):** Enforces filename regex validation and `path.relative()` containment checks against `uploadDir`. Private documents require either an authorized session (owner, matching `facilityId`, `ADMIN`, or `SUPER_ADMIN`) or a short-lived (120s), single-use (`jti`-tracked) JWT access token bound to `sub`, `docId`, `action`, and `purpose: 'DOCUMENT_ACCESS'`.

---

## 6. Authoritative Data Layer (`server/src/models/` & `db.js`)

### 6.1 Database Connection Lifecycle ([db.js](file:///c:/Users/mitta/Rakt-Setu/server/src/config/db.js))
- Targets database `raktsetu` (configurable via `DB_NAME`) with `maxPoolSize: 10`, `serverSelectionTimeoutMS: 5000`, and `cachedPromise` deduplication to prevent cold-start connection storms in serverless environments.
- Resets `cachedPromise` automatically on `disconnected`, `close`, or `error` events and sanitizes credentials from connection logs.
- In production or Vercel (`VERCEL=1`), `MONGODB_URI` is strictly required and in-memory fallbacks are disabled. In local dev/test, `MongoMemoryReplSet` (`USE_REPLICA_SET=true`) or `MongoMemoryServer` (`ENABLE_IN_MEMORY_DB=true` / `USE_MEMORY_DB=true`) can be enabled explicitly.
- **Idempotent Seeding ([seedData.js](file:///c:/Users/mitta/Rakt-Setu/server/src/config/seedData.js)):** Populates evaluation hospitals, blood banks, users, inventory, and requests only when `User.countDocuments() === 0`, and blocks automatic seeding in production unless `ALLOW_PRODUCTION_SEED=true`.

### 6.2 Core Mongoose Schemas & Relationships

```mermaid
erDiagram
    User ||--o{ Document : "uploads (userId)"
    User ||--o{ Appointment : "books (donorId)"
    User ||--o{ Donation : "completes (donorId)"
    User ||--o{ Request : "initiates (requestedBy)"
    User }o--o| Hospital : "affiliated via hospitalId / bloodBankId"
    Hospital ||--o{ BloodUnit : "stores (hospitalId)"
    Hospital ||--o{ Request : "requests / fulfills (hospitalId, targetFacilityId)"
    Request ||--o{ BloodUnit : "reserves (reservedForRequest)"
    Hospital ||--o{ Appointment : "hosts (facilityId)"
    Hospital ||--o{ Donation : "records (facilityId)"
```

- **`User`** ([User.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/User.js)): Credentials (`bcryptjs` pre-save hash, `password` `select: false`), `role` (`SUPER_ADMIN`, `ADMIN`, `HOSPITAL_STAFF`, `DONOR`), `bloodGroup`, profile attributes, facility affiliations (`hospitalId`, `bloodBankId`), and `tokenVersion`.
- **`Hospital`** ([Hospital.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/Hospital.js)): Registered `Hospital` or `Blood Bank` facilities (`facilityId` unique), location/region, license, `inventoryHealth`, and summary `inventory` Map keyed by blood group. Indexed on `{ type: 1, city: 1 }`.
- **`BloodUnit`** ([BloodUnit.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/BloodUnit.js)): Barcoded unit (`unitId` unique), `bloodType`, `componentType`, `collectionDate`, `expiryDate`, `status` (`available`, `reserved`, `used`, `expired`, `quarantine`), `hospitalId`, `reservedBy`, and `reservedForRequest`. Indexed on `{ bloodType: 1, status: 1 }`, `{ hospitalId: 1, status: 1 }`, and `{ expiryDate: 1 }`.
- **`Request`** ([Request.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/Request.js)): Requisition (`requestId` unique), `bloodGroup`, `component`, `unitsRequired`, `urgency`, `status` (`Pending`, `Pending Allocation`, `Approved`, `Dispatched`, `Fulfilled`, `Rejected`, `Cancelled`), `hospitalId`, `targetFacilityId`, `requestedBy`, and audit `timeline` subdocuments. Indexed on `{ hospitalId: 1, status: 1 }` and `{ urgency: 1, status: 1 }`.
- **`Appointment`** ([Appointment.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/Appointment.js)): Donor booking with `donorSlipCode` (unique), `status` (`Confirmed`, `Cancelled`, `Completed`), facility reference, date, and time. Indexed on `{ donorId: 1, date: 1 }`.
- **`Donation`** ([Donation.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/Donation.js)): Verified donation record with `certificateId` (unique), `testStatus`, `units`, and `recipientImpact`. Indexed on `{ donorId: 1, date: -1 }`.
- **`Document`** ([Document.js](file:///c:/Users/mitta/Rakt-Setu/server/src/models/Document.js)): File metadata (`filename` unique, `filePath`, `mimeType`, `fileSize`), `documentType` (`PROFILE_PHOTO`, `DONOR_ID`, `FACILITY_LICENSE`, etc.), `userId`, `ownerRole`, and `facilityId`. Indexed on `{ userId: 1, documentType: 1 }`.

---

## 7. Testing & Deployment Architecture

- **Backend Automated Test Runner (`npm test` -> [runAllTests.js](file:///c:/Users/mitta/Rakt-Setu/server/tests/runAllTests.js)):** Executes 61 checks across 7 suites (`auth.test.js`, `rbac.test.js`, `mongodb.test.js`, `multer.test.js`, `regression.test.js`, `productionHardening.test.js`, `serverlessCompatibility.test.js`) using `supertest` and `mongodb-memory-server`. Additional standalone verification scripts exist in `server/tests/` (e.g., `e2eLiveServerTest.js`, `criticalHardening.test.js`, `securityVerification.test.js`, `appointmentBookingFlow.test.js`).
- **Frontend Test Suite (`client` -> `npm test` -> `vitest run`):** Uses Vitest + `jsdom` + React Testing Library across 7 test files in [client/src/test/](file:///c:/Users/mitta/Rakt-Setu/client/src/test/authAndRoutes.test.jsx) covering routes, auth context, portal flows, UI components, and the print engine.
- **Deployment Topology:**
  - **Local Full-Stack:** Express serves `/api/*` and `public/` static files on port `5000` (`npm start`), while the Vite dev server runs on port `5173` proxying `/api` to `:5000`.
  - **Vercel Serverless:** [vercel.json](file:///c:/Users/mitta/Rakt-Setu/vercel.json) rewrites `/api/(.*)` to [api/index.js](file:///c:/Users/mitta/Rakt-Setu/api/index.js) (with [server/api/index.js](file:///c:/Users/mitta/Rakt-Setu/server/api/index.js) supporting standalone `server/` deployment), requiring `MONGODB_URI`, a >=32-character `JWT_SECRET`, `CORS_ORIGIN`, and S3/R2 credentials (`STORAGE_PROVIDER=s3` or `r2`) for document uploads.
