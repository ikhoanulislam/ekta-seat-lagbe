# Ekta Seat Lagbe? — Phase 1–2 / v1.2.0

Development release: existing full-stack frontend, admin dashboard and content CRUD, with hardened backend foundation and admin authentication. Existing homepage components, CSS, animations and four original images are unchanged relative to the previous full-stack source (images also match the uploaded frontend). No live deployment has been changed.

## Run locally (Windows PowerShell, Node.js 22)
Extract ZIP and open its root in VS Code. From root:
```powershell
cd backend
npm install
Copy-Item .env.example .env
```
Edit `backend/.env`: real MongoDB URI (Atlas database or local test MongoDB), exact `FRONTEND_ORIGIN=http://localhost:5173`, your admin email and unique password (12+ characters, <=72 UTF-8 bytes). Never share `.env`. No JWT secret is needed in v1.2; opaque session tokens replace JWT. Existing admin password hashes remain compatible. Use a new development database first; seed does not overwrite existing content or reset existing admin passwords.
```powershell
npm run seed
npm run dev
```
Check `http://localhost:4000/api/health` (200 and `{ "ok": true }`). Remove seed password from `.env` after successful provisioning. In a second terminal from root:
```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```
Open `http://localhost:5173/` or `http://localhost:5173/admin/login`. If Vite uses a different port, change FRONTEND_ORIGIN and restart the API, or run `npm run dev -- --port 5173 --strictPort`. Admin sessions expire in one hour, are kept in browser memory (refresh signs out), and logout invalidates the session in MongoDB. Password change invalidates all previous sessions. No student registration or exam login is implemented in this release.

## Tests
From backend: `npm run check`, `npm test`. After dependencies are installed, point `TEST_MONGODB_URI` at a **dedicated test cluster/server** with permission to create/drop a randomly named database (never production), and run:
```powershell
$env:TEST_MONGODB_URI='mongodb://127.0.0.1:27017'
npm run test:integration
```
The integration test uses a randomly named database, drops only that database, and skips when the variable is unset. From frontend: `npm run build`. See `docs/TESTING.md` for actual results and gates.

## What is included
- Express application factory separated from startup; validated environment, bounded JSON payload, CORS, rate limits, health status and graceful shutdown.
- Existing MongoDB business models and strict API validators; indexed student/payment lookup, session TTL index and audit records.
- bcrypt admin password verification, hashed random tokens, expiry, server logout, password-version invalidation, admin-only routes.
- Existing dashboard, batch, student, payment, notice, resource, media URL and settings management. Verified payments are now locked against editing/deleting. Manual enrollment remains separate from payment verification.
- API audit endpoint (no dedicated audit UI yet); audit is best-effort, not a transactional or tamper-proof ledger.

## Engineering docs
- `docs/PRD-SRS.md` — agreed scope, business rules, release boundaries
- `docs/DATABASE.md` — current models, ERD, future exam models and invariants
- `docs/API.md` — current API contract and planned exam endpoints
- `docs/SECURITY.md` — controls, risks, migration
- `docs/TESTING.md` — automated test evidence and release gates
- `docs/DEPLOYMENT.md` — local/cloud setup, rollout and rollback
- `docs/ROADMAP.md` — implementation sequence

The previous JWT sessions will not work; redeploy frontend and API together. The exam engine, student ID/PIN, PDF generation, dynamic ranking, direct file upload, robust payment corrections, transaction-safe relationship enforcement and production load/security testing remain future phases. Do not collect real student information until integration tests and production gates pass.
