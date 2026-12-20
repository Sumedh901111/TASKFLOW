# TaskFlow – MERN Task Management Application

**TaskFlow** is a full-stack, responsive task management application developed for the **Frigga Cloud Labs Software Developer Intern Practical Assessment**. It enables users to manage personal tasks through a secure dashboard with authentication, task tracking, filtering, sorting and progress statistics.

## Live Application

| Component | URL |
|---|---|
| Frontend | https://taskflow-seven-liart.vercel.app |
| Backend API | https://taskflow-580p.onrender.com |
| API Health Check | https://taskflow-580p.onrender.com/api/v1/health |
| GitHub Repository | https://github.com/Sumedh901111/TASKFLOW |

## Features

### Authentication and Security
- User registration and login.
- Password hashing using bcryptjs.
- JWT-based authentication.
- Protected frontend routes.
- Persistent authenticated sessions.
- User-specific task ownership and access control.
- Input validation using Zod.
- Security headers using Helmet.
- CORS origin allow-listing.
- Centralized error handling.

## Screenshots

### Registration
![Registration](screenshots/registration.png)

### Login
![Login](screenshots/login.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Task creation form
![Task creation form](screenshots/task-management.png)

### Search, Filter and Sort
![Search, Filter and Sort](screenshots/search-filter.png)

### Task management features
- Create, view, update and delete tasks.
- Set task titles and descriptions.
- Assign priorities: Low, Medium and High.
- Track task status: To Do, In Progress and Completed.
- Set task due dates.
- Search tasks by keyword.
- Filter tasks by status and priority.
- Sort tasks and paginate results.
- Delete confirmation and appropriate loading, empty and error states.

### Dashboard
- Total task statistics.
- To Do, In Progress and Completed task counts.
- Overdue task tracking.
- Recent task overview.
- Responsive dashboard interface.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS |
| Logging | Morgan |
| Testing | Jest, Supertest, MongoDB Memory Server |
| Frontend Quality | ESLint |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## System Architecture

TaskFlow follows a client-server architecture.

```text
                 User
                  |
                  v
       React Frontend (Vercel)
                  |
             Axios API
                  |
             HTTPS REST
                  |
                  v
       Express Backend (Render)
                  |
          Authentication
          Validation
          Middleware
                  |
                  v
          Controllers
                  |
                  v
            Services
                  |
                  v
          Mongoose Models
                  |
                  v
           MongoDB Atlas
```

### Project Structure

```text
TASKFLOW/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── vercel.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── .gitignore
├── CODE0_LOG.md
└── README.md
```

The backend uses a modular MVC-inspired structure. Routes handle endpoint definitions and validation, controllers manage HTTP requests and responses, services contain application logic, and Mongoose models handle database persistence.

All task queries are scoped to the authenticated user to prevent unauthorized access to another user's data.

## Local Installation and Setup

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Sumedh901111/TASKFLOW.git
cd TASKFLOW
```

### 2. Install dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 3. Configure backend environment variables

Create a local environment file:

```bash
touch server/.env
```

Add the following configuration:

```env
NODE_ENV=development
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace-with-a-random-secret-at-least-32-characters
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace the local MongoDB URI with your own Atlas connection string.

Generate a secure JWT secret using:

```bash
openssl rand -base64 48
```

Never commit your actual `.env` file or expose database credentials and JWT secrets.

### 4. Start the backend

From the repository root:

```bash
npm --prefix server run dev
```

The backend starts on the configured port.

### 5. Start the frontend

Open another terminal:

```bash
npm --prefix client run dev
```

Open the local Vite URL:

```text
http://localhost:5173
```

The Vite development proxy forwards `/api` requests to the backend at `http://127.0.0.1:5001`.

## Environment Variables

### Backend

| Variable | Required | Description |
|---|---|---|
| NODE_ENV | No | Application environment |
| PORT | No | Backend server port |
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | JWT signing secret, minimum 32 characters |
| JWT_EXPIRES_IN | No | Token expiration duration; defaults to 7d |
| CLIENT_ORIGIN | No | Allowed frontend origin for CORS |

### Frontend

| Variable | Required | Description |
|---|---|---|
| VITE_API_URL | No | Backend API base URL; defaults to `/api/v1` |

For production, configure:

```env
VITE_API_URL=https://taskflow-580p.onrender.com/api/v1
```

## API Documentation

**Base URL:** `https://taskflow-580p.onrender.com/api/v1`

Successful API responses follow this structure:

```json
{
  "success": true,
  "data": {}
}
```

Error responses follow this structure:

```json
{
  "success": false,
  "error": {
    "message": "Error message",
    "details": []
  }
}
```

### Authentication Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/health` | No | API health check |
| POST | `/auth/register` | No | Register a new account |
| POST | `/auth/login` | No | Authenticate a user |
| GET | `/auth/me` | Yes | Retrieve current user |

### Task Endpoints

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| GET | `/tasks` | Yes | Retrieve tasks |
| GET | `/tasks/stats` | Yes | Retrieve dashboard statistics |
| POST | `/tasks` | Yes | Create a task |
| GET | `/tasks/:taskId` | Yes | Retrieve a specific task |
| PATCH | `/tasks/:taskId` | Yes | Update a task |
| DELETE | `/tasks/:taskId` | Yes | Delete a task |

Authenticated requests use:

```http
Authorization: Bearer <JWT_TOKEN>
```

The task listing endpoint supports keyword search, status filtering, priority filtering, sorting and pagination.

### Task Values

**Status**
- `todo`
- `in-progress`
- `completed`

**Priority**
- `low`
- `medium`
- `high`

## Testing and Quality Verification

The following checks were performed during development.

| Verification | Result |
|---|---|
| User registration | Passed |
| User login | Passed |
| Task creation | Passed |
| Task retrieval | Passed |
| Task updating | Passed |
| Task deletion | Passed |
| Database persistence after refresh | Passed |
| Search and filtering | Passed |
| Sorting | Passed |
| Backend automated tests | 8/8 passed |
| Frontend ESLint | Passed |
| Frontend production build | Passed |

### Automated Backend Tests

Run:

```bash
npm --prefix server test
```

Verified test cases include:

1. Health endpoint response.
2. Registration validation and password hashing.
3. Login with valid and invalid credentials.
4. Authentication enforcement and invalid task input rejection.
5. Task creation, retrieval, filtering, updating and deletion.
6. Protection against cross-user task access.
7. Priority sorting, pagination and overdue task counts.
8. Unknown API route handling.

### Frontend Quality Checks

Run:

```bash
npm --prefix client run lint
npm --prefix client run build
```

Both commands completed successfully during project verification.

## Deployment

TaskFlow is deployed using separate frontend and backend hosting services.

### Frontend – Vercel

- Repository: GitHub TaskFlow repository.
- Root Directory: `client`
- Framework: Vite.
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment Variable: `VITE_API_URL`

### Backend – Render

- Repository: GitHub TaskFlow repository.
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variables: `NODE_ENV`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`.

### Database – MongoDB Atlas

MongoDB Atlas provides persistent cloud database storage. Network access and database credentials are configured through Atlas and the backend hosting environment.

## Code0 Development Documentation

The `CODE0_LOG.md` file documents the Code0-assisted development activities associated with the project.

It records development assistance and outcomes based on the activities actually performed. No unverified prompts or results are claimed.

## Future Improvements

- Task reminders and notifications.
- Calendar-based task visualization.
- Task labels and categories.
- Improved analytics and productivity insights.
- Automated end-to-end testing.

## Author

**Sumedh Bodke**

Computer Engineering Student

GitHub: [@Sumedh901111](https://github.com/Sumedh901111)

---

**TaskFlow – Plan. Track. Complete.**
