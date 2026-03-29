# Task API (NestJS + TypeORM + PostgreSQL)

A production-style NestJS service that exposes CRUD endpoints for lightweight task tracking. It uses TypeORM to talk to PostgreSQL and includes validation, health checks, and Docker assets for local development.

## Tech Stack
- NestJS 11 with global validation pipe
- TypeORM 0.3 with repository pattern and UUID primary keys
- PostgreSQL 16 (via Docker) or any compatible Postgres instance
- Class-validator / class-transformer for DTO validation

## Prerequisites
- Node.js 20.x and npm 10+
- Docker Desktop (optional but recommended for running PostgreSQL locally)

## Quick Start
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Provision PostgreSQL** (choose one)
   - With Docker: `docker compose up -d postgres`
   - Existing database: make sure you have credentials handy
3. **Configure environment**
   ```bash
   cp .env.example .env
   # adjust the values if your DB credentials differ
   ```
4. **Run the API**
   ```bash
   npm run start:dev
   ```
   The server boots on `http://localhost:3000/api` by default.

### Multi-tenant header requirement
Every request (except `GET /api/health`) must include an `x-tenant-id` header. Without it, the API responds with `400 Tenant ID is required`.

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/employees -H 'x-tenant-id: demo-tenant'
```

## Available npm Scripts
| Command | Description |
| --- | --- |
| `npm run start` | Start the app once (production profile). |
| `npm run start:dev` | Start in watch mode with live reload (recommended during development). |
| `npm run build` | Compile TypeScript to JavaScript in `dist/`. |
| `npm run test` | Run unit tests (no DB connection required). |
| `npm run lint` | Run ESLint with autofix. |

## Environment Variables
The service reads configuration via `@nestjs/config`. All variables shown below are optional thanks to sane defaults in `src/app.module.ts`.

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port. |
| `DATABASE_URL` | _undefined_ | Full Postgres connection string (takes precedence over the keys below). |
| `DB_HOST` | `127.0.0.1` | Database host when `DATABASE_URL` is omitted. |
| `DB_PORT` | `5432` | Database port. |
| `DB_USERNAME` | `postgres` | Database user. |
| `DB_PASSWORD` | `postgres` | Database password. |
| `DB_NAME` | `bharat` | Database name. |
| `DB_SYNC` | `true` | Allows TypeORM to sync schema on startup (disable in production). |
| `DB_SSL` | `false` | Enable TLS when connecting to managed Postgres providers. |

## API Overview
All routes are prefixed with `/api` (see `main.ts`).

| Method | Route | Description |
| --- | --- | --- |
| `GET /api` | Welcome payload showing the API is online. |
| `GET /api/health` | Lightweight health check with timestamp. |
| `POST /api/tasks` | Create a task. Requires `title` (string, <= 140 chars). Optional `description`, `status`. |
| `GET /api/tasks` | List tasks. Optional `status` query param (PENDING, IN_PROGRESS, COMPLETED). |
| `GET /api/tasks/:id` | Fetch a single task by UUID. |
| `PATCH /api/tasks/:id` | Update any subset of `title`, `description`, or `status`. |
| `DELETE /api/tasks/:id` | Remove a task. |
| `GET /api/employees` | Paginated employees listing with `page`, `limit`, `search`, `department`, `sortBy`, `order` query params. (Requires `x-tenant-id`.) |

### Sample Requests
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "Draft README",
    "description": "Describe how to run the NestJS service"
  }'

curl 'http://localhost:3000/api/employees?search=ali&sortBy=salary&order=DESC' \
  -H 'x-tenant-id: demo-tenant'
```

### Task Entity Shape
```ts
{
  id: string; // UUID v4
  title: string;
  description?: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  createdAt: string; // ISO timestamp (timestamptz)
  updatedAt: string;
}
```

## Local Database via Docker
The included `docker-compose.yml` starts a disposable PostgreSQL instance configured to work with the defaults in `.env.example`.

```bash
docker compose up -d postgres
# to stop and remove the container:
docker compose down
```

Data persists in the `.postgres-data` directory (gitignored). Remove that folder to fully reset your local database.

## Production Notes
- Disable `DB_SYNC` and manage schema via migrations for real deployments.
- Set `DB_SSL=true` (or provide `DATABASE_URL` with `?sslmode=require`) when targeting managed Postgres.
- Behind a load balancer, wire the `/api/health` endpoint to your monitoring/uptime checks.

## Testing
`npm run test` covers the lightweight controller unit tests. You can expand coverage by adding repository/service specs or e2e tests as needed.
