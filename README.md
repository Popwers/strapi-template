# Strapi template

Strapi 5 CMS template with Docker, Vite+ tooling, semantic versioning, and S3 backup.

Type `make` for the command list. `vp` delegates to npm (`package-lock.json`).

## New project checklist

After you clone this template, replace the placeholders before you go further.

1. Rename the project. Set `name` in `package.json`. semantic-release reads the repository from the git remote.
2. Generate secrets. `cp .env.example .env && sh generate-keys.sh` (fills `APP_KEYS`, `API_TOKEN_SALT`, `JWT_SECRET`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `ENCRYPTION_KEY`; values are written to `.env` only, never printed).
3. Set the sender address. `defaultFrom` / `defaultReplyTo` in `config/plugins.ts` (currently `not-reply@your-project.fr`).
4. Set the backup alert address. `BACKUP_ALERT_EMAIL_TO` gets one e-mail, through the project's SMTP, for each backup run with a failed step.
5. Install deps and Git hooks. `make install` (`vp i` then `vp config`; staged files get `vp check --fix` on commit, and a push runs `make verify`, plus the e2e suite when app code changed).
6. Generate content types. After you create content types, run `vp run gen:types`.

Notes:

- `strapi.uuid` in `package.json` is empty on purpose (telemetry disabled). Set one only if you want telemetry.
- The admin favicon used at build time is `src/admin/extensions/favicon.png`. The root `favicon.png` is the public one.
- `.gitignore` excludes `*.csv` from version control. Uploaded CSVs are unaffected (uploads accept `text/csv`).

## Get started

### Prerequisites

- [Vite+](https://vite.dev/plus) (`vp`)
- Node.js LTS (`vp env use lts`)
- npm (comes with Node; `vp` calls it because `packageManager` is npm)
- PostgreSQL

### Local (no Docker)

1. Clone the repository:

   ```bash
   git clone https://github.com/Popwers/strapi-template.git
   cd strapi-template
   ```

2. Install dependencies and Git hooks:

   ```bash
   make install
   ```

3. Copy `.env.example` to `.env` and run `sh generate-keys.sh`.

4. Start the development server:

   ```bash
   make dev
   ```

The API is at `http://localhost:1337`. The admin panel is at `http://localhost:1337/admin`.

`make dev` runs `vp run dev`, which runs `strapi develop`. Do not type `vp dev`.

## Docker

This project ships a multi-stage Dockerfile and Compose files.

### Prerequisites

- Docker
- Docker Compose

### Run

1. Clone the repository:

   ```bash
   git clone https://github.com/Popwers/strapi-template.git
   cd strapi-template
   ```

2. Copy `.env.example` to `.env` and run `sh generate-keys.sh`.

3. Start the stack.

   Production:

   ```bash
   docker compose up -d
   ```

   Development (hot reload):

   ```bash
   docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d
   ```

The API is at `http://localhost:1337`. The admin panel is at `http://localhost:1337/admin`.

## Tooling

| Task | Command |
| --- | --- |
| Install deps and hooks | `make install` |
| Reinstall Git hooks | `make hooks` |
| Lint, format, typecheck | `make check` |
| Auto-fix | `vp check --fix` |
| Tests | `make test` |
| Pre-push checks (check + tests) | `make verify` |
| E2E (Docker + e2e) | `make e2e` |
| Dev server | `make dev` |
| Production build | `make build` |

There is no CI check workflow: `.github/workflows/versionning.yml` only runs semantic-release on `master`. Checks run locally in the `pre-push` hook: `make verify`, then the e2e suite when app code changed. Hooks install themselves with the dependencies (`prepare` runs `vp config`); `make hooks` reinstalls them.

Lint, format, and typecheck are Vite+ (`vite-plus`), configured in `vite.config.mts`. anti-slop is vendored from https://github.com/dmmulroy/anti-slop. This template has no Tailwind, so it does not use `@shadcn/lint` or `cn`.
