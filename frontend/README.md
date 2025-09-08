# Todo Frontend

React + TypeScript + Vite app that consumes the backend API documented in `../frontend_handout/`.

## Prerequisites
- Node >= 18
- npm (o pnpm/yarn si prefieres)

## Environment
Create `./.env.local`:

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_MODE=development
```

## Install
```bash
npm install
```

## Run (dev)
```bash
npm run dev
```

Vite will start at `http://localhost:5173`.

## Generate API Types (OpenAPI)
The types are generated from `../frontend_handout/openapi.json`:

```bash
npm run generate:types
```

This updates `src/api/schema.ts`.

## Build
```bash
npm run build
```

## Project Structure
- `src/api` — OpenAPI types (`schema.ts`) and API wrappers (`todos.ts`)
- `src/pages/Todos.tsx` — Todos page (list, create, toggle, delete, filters, pagination)
- `src/App.tsx` — Router setup
