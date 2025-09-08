# Todo Frontend - Project Plan

## Overview
A learning-oriented React + TypeScript frontend that communicates with the backend API documented in `frontend_handout/`. The app will implement a Todo CRUD with pagination, filters, and clear UX states.

## Backend API
- Base URL (dev): `http://127.0.0.1:8000`
- OpenAPI spec: `frontend_handout/openapi.json`
- Endpoints: `/health`, `/todos/`, `/todos/paged`, `/todos/{id}` (GET/POST/PUT/DELETE)

## Technologies
- React 18 + TypeScript
- Vite (build tool)
- React Router
- Axios (HTTP client) via a small wrapper
- Tailwind CSS (styling) and existing UI patterns
- ESLint + Prettier
- (Optional) TanStack Query for data fetching and caching

## Environment
- `.env.local`
  - `VITE_API_BASE_URL=http://127.0.0.1:8000`
  - `VITE_MODE=development` (or `local` for mocks)

## API Types / SDK
- Option A (default for learning): Generate TS types from OpenAPI
  - Command: `npx openapi-typescript ./frontend_handout/openapi.json -o src/api/schema.ts`
- Option B: Generate a `typescript-fetch` SDK (if preferred later)

## App Structure
- `src/api` — OpenAPI types and API wrappers (`todos.ts`)
- `src/components` — Reusable UI (Button, Input, Checkbox, Modal)
- `src/pages/todos` — `TodosList.tsx`, (optional) `TodoDetail.tsx`
- `src/hooks` — Custom hooks for data logic
- `src/lib` — Router setup, helpers

## Features (MVP)
- List Todos: `GET /todos/paged` with `limit`, `completed`, `after` cursor
- Create Todo: `POST /todos/`
- Update Todo: `PUT /todos/{id}` (edit fields, toggle `completed`)
- Delete Todo: `DELETE /todos/{id}`
- Filters: by `completed`; adjustable `limit`
- UX states: loading, error, empty; optimistic updates where safe

## Routing
- `/todos` — main list with create form and load more
- `/todos/:id` — optional detail/edit route

## Execution Plan
1. Initialize React + TS app (Vite), set up ESLint/Prettier
2. Configure `.env.local` and base URL
3. Generate OpenAPI types (Option A) and create `src/api/todos.ts`
4. Implement pages and components for Todos (list, form, item)
5. Wire routing and navigation
6. Add loading/error/empty states, optimistic updates
7. Optional: integrate TanStack Query for caching and retries
8. Document commands and decisions in README

## Commands (to be used during implementation)
```bash
# Generate types from OpenAPI (Option A)
npx openapi-typescript ./frontend_handout/openapi.json -o src/api/schema.ts
```
