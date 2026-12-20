# TaskFlow

TaskFlow is a responsive, personal task manager built for the Frigga Cloud Labs Software Developer Intern practical assessment. It combines a React dashboard with a versioned Express/Mongoose API, JWT-based authentication, and user-scoped task access.

## Screenshots

Screenshots are not included yet. The available browser capture produced incomplete images, so they were not committed as if they were representative. Capture the dashboard after configuring MongoDB and creating a demo account.

## Features

- Account registration and login with bcrypt password hashing and signed JWTs.
- Protected routes and persistent browser sessions; expired/invalid sessions are cleared.
- User-specific task ownership enforced by the API, never by a client-provided user ID.
- Dashboard totals for all, to-do, in-progress, completed, and overdue tasks.
- Task create, view, edit, and delete with status, priority, description, and due date.
- Server-side search, status/priority filters, sorting, and pagination.
- Responsive layout, empty/loading/error states, and delete confirmation.
- Request validation with Zod, Helmet security headers, CORS allow-listing, and centralized errors.

## Technology

- **Client:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Lucide React.
- **Server:** Node.js, Express 5, MongoDB/Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, Morgan.
- **Tests:** Jest, Supertest, and MongoDB Memory Server (tests do not need Atlas credentials).

## Architecture

```text
client/
  src/
    components/       # common, forms, layout
    context/          # authenticated session state
    hooks/
    pages/
    routes/           # protected/public route gates
    services/         # Axios, auth, and task API calls
    utils/
server/
  src/
    config/           # validated environment and MongoDB connection
    controllers/
    middleware/       # authentication, validation, errors
    models/
    routes/
    services/
    utils/
    app.js
    server.js
  tests/
```

The API uses a small MVC split: routes validate and dispatch, controllers shape HTTP responses, services contain auth/query logic, and Mongoose models own persistence rules. Task reads and writes always include the authenticated owner in their database filter.

## Local setup

### Requirements

- Node.js 20.19+ (or 22.12+) and npm.
- MongoDB Atlas database, or a local MongoDB instance.

### Install

From the repository root:

```bash
npm --prefix server install
npm --prefix client install
touch server/.env
```

Add the following settings to `server/.env`, replacing the MongoDB placeholders and JWT secret with your own values:

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/taskflow
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Generate a JWT secret locally with:

```bash
openssl rand -base64 48
```

In Atlas, create a database user and allow the development machine's IP in Network Access. Keep the URI and secret in `server/.env`; never commit that file. Environment files are intentionally not committed; the variable table below documents the required settings.

### Run the app

Start the backend and frontend in separate terminals:

```bash
npm --prefix server run dev
```

```bash
npm --prefix client run dev
```

Open the Vite URL printed in the client terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to `http://localhost:5000` during development. The backend refuses to start if required environment settings are missing or invalid.

### Validate

```bash
npm --prefix server test
npm --prefix client run lint
npm --prefix client run build
```

The first Jest run may download a MongoDB binary for MongoDB Memory Server; later runs use its local cache. Tests use an isolated in-memory database.

At final verification, `npm audit --omit=dev` reported zero vulnerabilities. The full audit still reports moderate findings in the Jest-only transitive `glob`/`minimatch` tree; the available automatic fix requires a forced Jest version change, so it was not applied without compatibility testing.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production`; defaults to `development`. |
| `PORT` | No | API port; defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection URI. |
| `JWT_SECRET` | Yes | HMAC signing secret, at least 32 characters. |
| `JWT_EXPIRES_IN` | No | JWT expiration duration accepted by `jsonwebtoken`; defaults to `7d`. |
| `CLIENT_ORIGIN` | No | Exact browser origin allowed by CORS; defaults to `http://localhost:5173`. |
| `VITE_API_URL` | No | Client API base URL; defaults to `/api/v1` for the Vite development proxy. Set to the deployed API base URL in production. |

## API

Base path: `/api/v1`. Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": { "message": "...", "details": [...] } }`. Authenticated requests send `Authorization: Bearer <token>`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | No | API health and timestamp. |
| `POST` | `/auth/register` | No | Register with `{ "name", "email", "password" }`; returns user and token. |
| `POST` | `/auth/login` | No | Sign in with `{ "email", "password" }`; returns user and token. |
| `GET` | `/auth/me` | Yes | Return the current authenticated user. |
| `GET` | `/tasks` | Yes | List tasks; supports `q`, `status`, `priority`, `sort`, `order`, `page`, `limit`. |
| `GET` | `/tasks/stats` | Yes | Return task counts and five recent tasks. |
| `POST` | `/tasks` | Yes | Create a task with title, optional description, status, priority, and due date. |
| `GET` | `/tasks/:taskId` | Yes | Read one owned task. |
| `PATCH` | `/tasks/:taskId` | Yes | Update one or more task fields. |
| `DELETE` | `/tasks/:taskId` | Yes | Delete one owned task. |

Task status values are `todo`, `in-progress`, `completed`; priorities are `low`, `medium`, `high`. Due dates accept a valid date string or `null`. The server rejects unknown fields, invalid input, and unauthorized access; a task owned by another user is returned as `404`.

## Deployment notes

No deployment has been performed. External deployment requires a configured Atlas database and credentials for the hosting providers.

- **Render API:** configure the `server/` directory as the service root, install with `npm install`, start with `npm start`, and set the server environment variables above. Set `CLIENT_ORIGIN` to the exact Vercel origin.
- **Vercel client:** configure `client/` as the project root, build with `npm run build`, output `dist`, and set `VITE_API_URL` to the deployed API URL ending in `/api/v1`. `client/vercel.json` sends client-side routes to the Vite SPA entry point.
- Ensure the API is reachable over HTTPS and the MongoDB Atlas network allow-list includes the backend host.

Deployment URLs will be added only after the deployed registration/login/task flows have actually been tested.

## Assessment activity log

See [CODE0_LOG.md](./CODE0_LOG.md). Only activities with verifiable prompts and results should be recorded; unavailable details are marked rather than invented.
