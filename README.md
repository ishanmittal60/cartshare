# CartShare

CartShare helps students close small-cart gaps on quick-commerce apps. The stack is MongoDB + Express + React + Node (MERN) hardened for production with typed env validation, structured logging, pagination, rate limiting, JWT key rotation, and automated tests on both tiers.
## Project Layout

- `backend/` – Express API, configuration layer, controllers, services, Jest + Supertest suites.
- `frontend/` – Vite + React SPA, Auth context, UI components, Vitest suites.
- `load-tests/` – k6 scripts for synthetic load.
- `.github/workflows/ci.yml` – GitHub Actions pipeline (lint → test → build for frontend, lint → test for backend).
## Environment & Secrets

Duplicate the example env files and update values before running locally or deploying:
```
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Backend variables (see `backend/.env.example`):

- `MONGODB_URI` – Mongo connection string.
- `JWT_SECRETS` – comma‑separated list for key rotation (`primary,previous`).
- `CLIENT_URL` – origin allowed by CORS.
- `OTP_PROVIDER_URL/KEY` – optional external OTP service. When omitted, OTPs log to console in non-production.
- Tuning knobs for rate limiting, logging, and request timeouts.

Frontend variables (`frontend/.env.example`):
- `VITE_API_URL` – base URL for the API (e.g. `http://localhost:5000/api`).
- `VITE_APP_ENV` / `VITE_APP_NAME` – surfaced in telemetry/UI.

## Local Development
```bash
# Backend
cd backend
npm install
npm run dev
# Frontend (new terminal)
cd frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173`. The dev server proxies API calls using `VITE_API_URL`.

### Docker Compose (local or staging)
```
docker compose up --build
```
Compose spins up MongoDB, the Express API, and the built SPA (served via Nginx). Override envs in `docker-compose.yml` or with a `.env` file at the project root.

## Quality Gates
### Backend (Jest + Supertest + mongodb-memory-server)

```
cd backend
npm run lint
npm test            # unit + integration with coverage
npm run test:coverage
```
### Frontend (Vitest + React Testing Library)

```
cd frontend
npm run lint
npm run test        # critical login/post/join flows with mocked APIs
npm run build
```
GitHub Actions mirrors these steps via `.github/workflows/ci.yml` and will fail the build on lint or test errors.

## Deployment
### Docker Images

- Backend: `backend/Dockerfile` (multi-stage, Node 20 Alpine, production deps only).
- Frontend: `frontend/Dockerfile` (Node builder → Nginx runtime with SPA fallback).
Build & push examples:

```
docker build -t registry.example.com/cartshare-backend ./backend
docker build -t registry.example.com/cartshare-frontend ./frontend
docker push registry.example.com/cartshare-backend
docker push registry.example.com/cartshare-frontend
```
Provision runtime env variables via your orchestration layer (Kubernetes, ECS, etc.), mount `.env` secrets, and wire logs to your aggregator (pino outputs JSON to stdout).

## Load Testing
Use the k6 script under `load-tests/cartshare.k6.js` to simulate the owner/joiner flow. Provide pre-existing user credentials via env vars:

```
k6 run \
	-e K6_BASE_URL=http://localhost:5000/api \
	-e K6_OWNER_EMAIL=owner@example.com \
	-e K6_OWNER_PASSWORD=ownerPass123 \
	-e K6_JOINER_EMAIL=joiner@example.com \
	-e K6_JOINER_PASSWORD=joinerPass123 \
	load-tests/cartshare.k6.js
```
Stages ramp from 10 → 60 VUs over ~3 minutes, creating posts, submitting join requests, and accepting them to mimic peak usage (~1k daily active users). Inspect API latencies, Mongo stats, and rate-limit metrics after each run.

## Production Checklist
- [ ] Secrets (`JWT_SECRETS`, OTP keys, DB creds) stored in a secret manager and rotated regularly.
- [ ] TLS terminated at your edge/CDN; `CLIENT_URL` locked down to trusted origins.
- [ ] Monitoring hooks consuming pino logs + error codes; alert on 5xx spikes.
- [ ] MongoDB indexes applied (see models) and cluster sized for write bursts.
- [ ] Helm/compose overrides set for `RATE_LIMIT_*` and `REQUEST_TIMEOUT_MS` per environment.
- [ ] CI passing (`npm run lint`, `npm test`, `npm run build`) before deploy.
- [ ] k6 script executed for the target concurrency profile with acceptable latency/err rates.
