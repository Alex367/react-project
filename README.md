### Equiply React Module

This module contains the frontend (React + TypeScript + Vite) application for Equiply.

### Install dependencies

```bash
npm install
```

```bash
rm -rf node_modules package-lock.json && npm install
```

### Start a local project

```bash
npm run dev
```

`npm start` is an alias for the same command. The dev server runs on http://localhost:3000.

### Environment variables

Create a `.env.local` (or provide the values at runtime via `env.js` / `globalThis._env_`):

| Variable                        | Purpose                             |
| ------------------------------- | ----------------------------------- |
| `VITE_APP_BACKEND_URL`          | Backend base URL for all API calls  |
| `VITE_APP_GOOGLE_MAPS_API_KEY`  | Google Maps / Places key            |
| `VITE_APP_EMPLOYEE_ACCESS_CODE` | Access code for the employee portal |

### Type check

```bash
npm run typecheck
```

### Lint

```bash
npm run lint
```

### Run tests

```bash
npm run test -- --run
```

`npm run test` without `--run` starts vitest in watch mode. Coverage:

```bash
npm run test -- --run --coverage
```

### Local build

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Check dependencies

```bash
npx depcheck
```

### Generate a new schema from openapi

```bash
npm run openapi-ts
```

The generator reads `src/api/shared/openapi.yaml`; refresh that file from the backend first, otherwise the output does
not change.
