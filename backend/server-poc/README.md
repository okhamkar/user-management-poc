# server-poc

NestJS API for **users** (CRUD, soft delete, hard delete) and **auth** (JWT). Uses **MySQL** and **TypeORM**.

## Prerequisites

- Node.js (LTS)
- MySQL

## Environment

Copy `.env.example` to `.env` or use `.env.dev`. Set at least:

- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `JWT_SECRET` (at least 16 characters)

## Install

```bash
npm install
```

## Run (development)

```bash
npm run start:dev
```

Port comes from `PORT` in env (e.g. `3001` in `.env.dev`).

## Database

Create the database (if it does not exist) and apply migrations:

```bash
npm run db:create
npm run migration:run
```

Or both in one step:

```bash
npm run db:setup
```

Other migration commands:

```bash
npm run migration:show
npm run migration:revert
```

## API docs

Swagger UI: `http://localhost:<PORT>/docs`

## Build / production

```bash
npm run build
npm run start:prod
```

## Tests

```bash
npm run test
npm run test:e2e
```
