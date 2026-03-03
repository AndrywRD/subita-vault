# SUBITA Vault

[![GitHub Repo](https://img.shields.io/badge/GitHub-AndrywRD%2Fsubita--vault-181717?logo=github)](https://github.com/AndrywRD/subita-vault)
[![Next.js](https://img.shields.io/badge/Next.js-14.2.15-000000?logo=nextdotjs)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![Python](https://img.shields.io/badge/Python-3.11%2B-3776AB?logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/license-Not%20specified-lightgrey)](#)

Editorial video archive for SUBITA Studio.

Current product flow is metadata-driven curation + external playback source (YouTube/Vimeo link). The API stores publication state and editorial metadata. The web app renders the archive experience for public users and a JWT-protected admin panel for curation.

## Status Snapshot (2026-03-03)

- Public pages are active: home, archive, video detail, series, information.
- Admin panel is active again at `/admin/login`.
- Video publication is done by URL (`POST /admin/videos/{id}/publish`), not direct binary upload.
- R2 settings still exist in backend config, but are optional in current flow.

## Monorepo Structure

```text
subita-vault-1.0/
  apps/
    api/                    # FastAPI + SQLAlchemy + Alembic
    web/                    # Next.js 14 app router frontend
  infra/
    docker/
      docker-compose.yml    # Local Postgres
  packages/
    shared/                 # Reserved for shared contracts/utilities
  start-system.ps1          # One-command local startup (Windows)
  README.md
```

## Stack

- Frontend: Next.js 14, React 18, TypeScript
- Backend: FastAPI, SQLAlchemy 2, Alembic
- Auth: JWT (admin login)
- Database: PostgreSQL 16 (Docker)
- Test DB (API tests): SQLite (`test_suite.db`, local artifact)

## Current Peculiarities (Important)

1. Admin stays in frontend, but only logged admin can mutate data.
2. Admin token is stored in browser localStorage (`subita_vault_admin_token`).
3. Publish accepts only YouTube/Vimeo URLs (validated by regex in backend).
4. `series` is editorial taxonomy (not provider):
   - `bastidores`, `curtas`, `ensaios`, `experimentos`, `processos`
5. `duration_label` is mandatory editorial metadata and must be `mm:ss` or `hh:mm:ss`.
6. Delete is soft delete (`deleted_at` set, record not physically removed).
7. Public `/videos` list is paginated and returns headers:
   - `x-total-count`, `x-page`, `x-limit`
8. On API startup:
   - tables can be auto-created (`AUTO_CREATE_TABLES=true`)
   - admin user is auto-ensured if `ADMIN_EMAIL` + `ADMIN_PASSWORD` are set

## Frontend Routes

| Route | Purpose |
|---|---|
| `/` | Home (featured + archive marker + list/grid toggle) |
| `/archive` | Full editorial list |
| `/v/[slug]` | Video detail + embed player |
| `/series` | Editorial taxonomy overview |
| `/information` | Manifesto + contact sheet |
| `/admin/login` | Admin authentication |
| `/admin/videos` | Admin list |
| `/admin/videos/new` | Create + publish |
| `/admin/videos/[id]/edit` | Edit/publish/unpublish/delete |
| `/videos` | Legacy redirect to `/archive` |
| `/videos/[slug]` | Legacy redirect to `/v/[slug]` |
| `/about` | Legacy redirect to `/information` |

## API Routes

| Method | Route | Notes |
|---|---|---|
| `POST` | `/auth/login` | Returns JWT |
| `GET` | `/videos` | Public published videos (paginated headers) |
| `GET` | `/videos/{slug}` | Public detail |
| `GET` | `/admin/videos` | Admin only |
| `GET` | `/admin/videos/{id}` | Admin only |
| `POST` | `/admin/videos` | Create draft |
| `PATCH` | `/admin/videos/{id}` | Update metadata |
| `POST` | `/admin/videos/{id}/publish` | Publish by YouTube/Vimeo URL |
| `POST` | `/admin/videos/{id}/unpublish` | Set back to draft |
| `DELETE` | `/admin/videos/{id}` | Soft delete |
| `GET` | `/health` | Health check |

## Environment Variables

### API (`apps/api/.env`)

Start from `apps/api/.env.example`.

| Key | Required | Example |
|---|---|---|
| `DATABASE_URL` | yes | `postgresql+psycopg://local:local@localhost:5432/subita_vault` |
| `JWT_SECRET` | yes | `change-this-secret` |
| `JWT_ALGORITHM` | yes | `HS256` |
| `JWT_EXPIRE_MINUTES` | yes | `120` |
| `ADMIN_EMAIL` | yes | `admin@subita.studio` |
| `ADMIN_PASSWORD` | yes | `change-me` |
| `CORS_ORIGINS` | yes | `http://localhost:3000` |
| `AUTO_CREATE_TABLES` | optional | `true` |
| `R2_*` | optional | Only needed for future storage flow |

`CORS_ORIGINS` accepts comma-separated URLs and JSON array format.

### Web (`apps/web/.env.local`)

Start from `apps/web/.env.local.example`.

| Key | Required | Example |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | yes | `http://localhost:8000` |

## Quick Start (Windows / PowerShell)

From project root:

```bash
npm run start:system
```

This script:

- ensures `.env` files from examples
- starts Postgres with Docker compose
- creates API venv if missing
- installs API + web dependencies
- runs Alembic migrations
- opens new terminal windows for API and web servers

Optional flags:

```bash
npm run start:system -- -CheckOnly -SkipInstall -SkipDocker -SkipMigrate
```

## Manual Setup

### 1) Start Postgres

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

Default local DB credentials from compose:

- host: `localhost`
- port: `5432`
- db: `subita_vault`
- user: `local`
- password: `local`

### 2) Start API

```bash
cd apps/api
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -e .[dev]
Copy-Item .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API docs:

- `http://localhost:8000/docs`

### 3) Start Web

```bash
cd apps/web
Copy-Item .env.local.example .env.local
npm install
npm run dev
```

Web:

- `http://localhost:3000`

## Admin Flow: Add and Publish Videos

1. Open `http://localhost:3000/admin/login`.
2. Login with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `apps/api/.env`.
3. Go to `Admin Videos` -> `New Video`.
4. Fill metadata:
   - title
   - description
   - series
   - duration (`mm:ss` or `hh:mm:ss`)
   - YouTube/Vimeo URL
5. Click `Create + Publish`.

Edit flow is available at `/admin/videos/[id]/edit` with actions:

- Save metadata
- Publish/Republish
- Unpublish
- Soft delete

## Scripts

### Root (`package.json`)

- `npm run start:system`
- `npm run web:dev`
- `npm run web:build`
- `npm run web:start`
- `npm run web:lint`

### Web (`apps/web/package.json`)

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
- `npm run typecheck`

### API (`apps/api`)

- `pytest`
- `alembic upgrade head`
- `uvicorn app.main:app --reload --port 8000`

## Troubleshooting

### `role "local" does not exist`

Your running Postgres instance does not have the user from `DATABASE_URL`.
Use `local:local` (compose defaults) or create the role manually.

### `database "subita_vault" does not exist`

Database was not initialized with expected name. Check compose env:

- `POSTGRES_DB=subita_vault`

### `Could not parse SQLAlchemy URL`

`DATABASE_URL` format is invalid. Use full form:

`postgresql+psycopg://user:password@host:port/database`

### `open //./pipe/dockerDesktopLinuxEngine`

Docker Desktop engine is not running on Windows.
Start Docker Desktop and run compose again.

### `error parsing value for field "CORS_ORIGINS"`

Use valid value for `CORS_ORIGINS`, e.g.:

- `http://localhost:3000`
- `http://localhost:3000,http://localhost:3001`
- `["http://localhost:3000"]`

## Git Hygiene (What should NOT be committed)

Already covered by `.gitignore`:

- dependencies (`node_modules`, virtualenvs)
- build artifacts (`.next`, `dist`, `build`, `*.tsbuildinfo`)
- local env files (`.env*`, except examples)
- caches (`__pycache__`, `.pytest_cache`, `.mypy_cache`, `.ruff_cache`)
- local databases (`*.db`, `*.sqlite3`)

Recommended check before commit:

```bash
git status --short
```

## Push to GitHub

Target repository:

- `https://github.com/AndrywRD/subita-vault`

If this folder is the git root, standard push flow is:

```bash
git add .
git commit -m "chore: sync docs and repo hygiene"
git push origin main
```

If this folder is not the git root yet, initialize here first:

```bash
git init
git branch -M main
git remote add origin https://github.com/AndrywRD/subita-vault.git
git add .
git commit -m "feat: initial subita vault import"
git push -u origin main
```
