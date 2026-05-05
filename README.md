# Task Tracker

A full-stack mobile task management app built as a production-grade monorepo.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express, TypeScript, MongoDB, Mongoose |
| Auth | JSON Web Tokens (JWT), bcryptjs |
| Validation | Zod |
| Mobile | React Native, Expo, TypeScript |
| State / Data | TanStack Query v5, React Context |
| Navigation | React Navigation v6 (Native Stack) |
| Secure Storage | expo-secure-store |
| HTTP Client | Axios |

---

## Prerequisites

- **Node.js** 18+
- **MongoDB** running locally (or a MongoDB Atlas URI)
- **Expo CLI** — `npm install -g expo-cli` or use `npx expo`
- **Expo Go** app on your iOS / Android device, or an emulator

---

## Setup & Run

### Backend

```bash
cd backend
npm install
cp .env.example .env   # then fill in your values
npm run dev
```

The API will be available at `http://localhost:5000`.

### Mobile

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iOS).

> **Note:** Update `BASE_URL` in `mobile/src/api/client.ts` to your machine's local IP (e.g. `http://192.168.1.x:5000`) when testing on a physical device.

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `5000` | Port the Express server listens on |
| `MONGODB_URI` | `mongodb://localhost:27017/tasktracker` | MongoDB connection string |
| `JWT_SECRET` | _(required)_ | Secret used to sign JWT tokens |

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/auth/signup` | ❌ | Register a new user, returns JWT |
| `POST` | `/auth/login` | ❌ | Login, returns JWT |
| `GET` | `/tasks` | ✅ | Get all tasks (supports `?filter=completed\|pending`) |
| `POST` | `/tasks` | ✅ | Create a new task |
| `PATCH` | `/tasks/:id` | ✅ | Update task title, description, or completed status |
| `DELETE` | `/tasks/:id` | ✅ | Delete a task |
| `GET` | `/health` | ❌ | Health check |

All protected routes require `Authorization: Bearer <token>` header.

All responses follow the shape:
```json
{ "success": true, "data": { ... } }
{ "success": false, "message": "Error description" }
```

---

## Features

- **Authentication** — Signup / Login with JWT; token persisted securely with `expo-secure-store`
- **Auto-login** — Token restored on app startup; navigates straight to tasks if valid
- **Task CRUD** — Create, read, update (title, description, completed), and delete tasks
- **Ownership enforcement** — Users can only access their own tasks
- **Filter tabs** — View All / Pending / Completed tasks
- **Optimistic updates** — Toggle complete updates UI instantly, rolls back on error
- **Pull-to-refresh** — FlatList supports `onRefresh` via TanStack Query's `isRefetching`
- **Bottom-sheet modal** — Create / edit tasks in a slide-up modal
- **Empty state** — Friendly illustration with a CTA when no tasks exist
- **Form validation** — Client-side and server-side (Zod) validation with clear error messages
- **Logout** — Clears token, resets QueryClient cache, redirects to Login

---

## Folder Structure

```
task-tracker/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection
│   │   ├── controllers/   # Route handler logic (auth, tasks)
│   │   ├── middleware/     # JWT auth guard, Zod validation schemas
│   │   ├── models/        # Mongoose schemas (User, Task)
│   │   ├── routes/        # Express routers
│   │   ├── types/         # Shared TypeScript interfaces
│   │   └── index.ts       # Express app entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
└── mobile/
    ├── src/
    │   ├── api/           # Axios client + auth/task API functions
    │   ├── components/    # TaskCard, TaskForm, EmptyState, Spinner, ErrorBanner, theme
    │   ├── hooks/         # TanStack Query hooks (useTasks, useAuth)
    │   ├── navigation/    # RootNavigator (Auth stack ↔ App stack)
    │   ├── screens/       # LoginScreen, SignupScreen, TasksScreen
    │   ├── store/         # AuthProvider (React Context + SecureStore)
    │   └── types/         # Shared TypeScript interfaces
    ├── App.tsx
    ├── app.json
    ├── package.json
    └── tsconfig.json
```
