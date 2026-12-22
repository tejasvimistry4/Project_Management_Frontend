# ProjectFlow — Project Management Frontend

A modern, role-aware project management web application built with **Next.js (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, **Zustand**, and **Axios**. Designed for teams and organizations to manage projects, tasks, milestones, issues, time tracking, analytics, audit logs, and notifications from a unified workspace.

> **Scope:** This README documents the **frontend application** (`project-management-frontend`) only. It connects to a separate backend REST API (defaulting to `http://localhost:3000/api`).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Setup Instructions](#setup-instructions)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [API Integration](#api-integration)
- [Authentication Flow](#authentication-flow)
- [Architecture](#architecture)

---

## Project Overview

**ProjectFlow** (`project-management-frontend`) provides a responsive workspace dashboard and full CRUD workflows across core project management domains:

- Multi-organization administration and membership management
- Project lifecycle management (active, archived, member roles)
- Task and milestone tracking with task-to-milestone linking
- Issue triage with severity levels, status workflows, and change history
- Threaded comments and comment history on tasks and issues
- Time entry logging, daily/weekly timesheets, approval workflows, and summaries
- Project health analytics, team workload views, audit logging, and real-time unread notification counts

---

## Tech Stack

| Category | Technology | Version |
| --- | --- | --- |
| Framework | Next.js (App Router + Turbopack) | `16.5.0` |
| UI Library | React / React DOM | `19.3.1` |
| Language | TypeScript (`strict: true`, `@/*` path alias) | `^5` |
| Styling | Tailwind CSS + `@tailwindcss/turbopack` | `4.3.3` |
| State Management | Zustand (`persist` + `sessionStorage`) | `^5.1.0` |
| HTTP Client | Axios | `^1.22.0` |
| Icons | Lucide React | `^1.87.0` |
| Notifications | React Toastify | `^11.2.0` |
| Linting | ESLint (`eslint-config-next`) | `^10` / `16.5.0` |

---

## Folder Structure

```text
project-management-frontend/
├── .env.local                  # Local environment variables (gitignored)
├── eslint.config.mjs           # ESLint flat config (Next.js Core Web Vitals + TS)
├── next.config.ts              # Next.js & Turbopack CSS loader configuration
├── package.json                # Dependencies and npm scripts (runs on port 3001)
├── tsconfig.json               # TypeScript compiler options and @/* alias
├── public/                     # Static SVG assets
└── src/
    ├── app/                    # Next.js App Router pages, layouts, and error/loading states
    │   ├── (auth)/             # Public authentication routes
    │   │   ├── login/page.tsx
    │   │   └── register/page.tsx
    │   ├── (dashboard)/        # Protected workspace routes wrapped in DashboardShell
    │   │   ├── layout.tsx
    │   │   ├── analytics/page.tsx
    │   │   ├── audit-log/page.tsx
    │   │   ├── dashboard/page.tsx
    │   │   ├── issues/
    │   │   │   ├── page.tsx
    │   │   │   └── [issueId]/page.tsx
    │   │   ├── milestones/
    │   │   │   ├── page.tsx
    │   │   │   └── [milestoneId]/page.tsx
    │   │   ├── notifications/page.tsx
    │   │   ├── organizations/page.tsx
    │   │   ├── projects/
    │   │   │   ├── page.tsx
    │   │   │   └── [projectId]/page.tsx
    │   │   ├── tasks/
    │   │   │   ├── page.tsx
    │   │   │   └── [taskId]/page.tsx
    │   │   └── time-tracking/
    │   │       ├── page.tsx
    │   │       ├── [entryId]/page.tsx
    │   │       ├── approvals/page.tsx
    │   │       ├── summary/page.tsx
    │   │       └── timesheets/page.tsx
    │   ├── error.tsx           # Global error boundary
    │   ├── globals.css         # Tailwind CSS import & CSS variables
    │   ├── layout.tsx          # Root HTML layout & ToastProvider
    │   ├── loading.tsx         # Root loading spinner
    │   ├── not-found.tsx       # 404 page
    │   └── page.tsx            # Root route (redirects to /login)
    ├── components/             # Shared, reusable UI primitives
    │   ├── common/             # BrandLogo
    │   ├── forms/              # Input, Select, Textarea, SearchInput, FieldWrapper
    │   ├── layout/             # DashboardShell (sidebar, topbar, auth guard)
    │   ├── tables/             # Table & RowActions
    │   └── ui/                 # Modal, ConfirmModal, Button, Alert, StatCard, StatusBadge, Pagination, etc.
    ├── constants/              # Domain labels, badge styles, and option lists
    ├── features/               # Feature modules (components, custom hooks, feature types)
    │   ├── analytics/
    │   ├── audit-logs/
    │   ├── auth/
    │   ├── comment/
    │   ├── issues/
    │   ├── milestones/
    │   ├── notifications/
    │   ├── organizations/
    │   ├── projects/
    │   ├── tasks/
    │   └── time-tracking/
    ├── hooks/                  # Shared React hooks (useDebounce, useOutsideDismiss)
    ├── lib/                    # Role-based permissions & project member helpers
    ├── providers/              # ToastProvider (react-toastify)
    ├── services/               # Axios client & domain API service modules
    │   ├── api/axios.ts        # Configured Axios instance & token refresh interceptors
    │   ├── analytics/
    │   ├── audit-log/
    │   ├── auth/
    │   ├── comment/
    │   ├── issue/
    │   ├── milestone/
    │   ├── notification/
    │   ├── organization/
    │   ├── project/
    │   ├── task/
    │   ├── time-tracking/
    │   └── user/
    ├── store/                  # Zustand stores for auth, UI, and each domain resource
    ├── types/                  # TypeScript interfaces and API request/response contracts
    └── utils/                  # API error parsing, async, date, history, store factory, string, validation
```

---

## Setup Instructions

### Prerequisites

- **Node.js** (v20+ recommended, matching `@types/node: ^20`)
- **npm**
- A running instance of the ProjectFlow backend API (configured via `NEXT_PUBLIC_API_URL`)

### Installation & Running Locally

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Configure environment variables:**

   Create or verify `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

   The app runs on **port `3001`** (`next dev -p 3001`) at [http://localhost:3001](http://localhost:3001).

4. **Build and run for production:**

   ```bash
   npm run build
   npm run start
   ```

   `npm run start` also serves on **port `3001`** (`next start -p 3001`).

5. **Run linting:**

   ```bash
   npm run lint
   ```

---

## Environment Variables

| Variable | Required | Default Fallback | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | No (recommended) | `http://localhost:3000/api` | Base URL for all Axios API requests in `src/services/api/axios.ts`. |

> All `.env*` files are ignored by `.gitignore`.

---

## Features

### 1. Authentication (`/login`, `/register`)
- User sign-in (`LoginForm`) and registration (`RegisterForm`) with client-side validation (`src/utils/validation.ts`).
- Role selection during registration: `ADMIN`, `PROJECT_MANAGER`, `TEAM_LEAD`, `DEVELOPER` (default), `VIEWER`.
- Password recovery endpoints (`forgotPassword`, `resetPassword`) are implemented in `authService`.

### 2. Workspace Overview (`/dashboard`)
- Displays summary `StatCard` metrics for **Active Projects**, **Total Tasks**, **Total Issues**, and **Milestones**.
- Lists the 5 most recently updated tasks and issues, up to 3 active projects with member/task/issue counts, and quick-access navigation cards.

### 3. Organizations (`/organizations`)
- Visible in the sidebar exclusively to users with the `ADMIN` global role.
- Create, update, and delete organizations; view, add, update roles, and remove organization members.

### 4. Projects (`/projects`, `/projects/[projectId]`)
- Filterable project list, project creation/editing, archive/unarchive actions, and deletion.
- Project detail view with member management (adding users, updating project roles, removing members).

### 5. Tasks (`/tasks`, `/tasks/[taskId]`)
- Paginated and filterable task list, task creation/editing, status transitions, assignee updates, and deletion.
- Task detail page with change history (`getTaskHistory`) and embedded comments.

### 6. Milestones (`/milestones`, `/milestones/[milestoneId]`)
- Create, update, delete, and filter milestones.
- Milestone detail page supporting linking and unlinking tasks.

### 7. Issues (`/issues`, `/issues/[issueId]`)
- Paginated issue tracking with severity and status badges, assignment, and status updates.
- Issue detail page with issue history (`getIssueHistory`) and embedded comments.

### 8. Comments
- Reusable `CommentsSection` embedded in task and issue detail pages.
- Supports creating, editing, deleting comments, and viewing task/issue comment history.

### 9. Time Tracking (`/time-tracking`)
- **Entries (`/time-tracking`, `/time-tracking/[entryId]`):** Log, update, and delete time entries and view entry audit trails.
- **Timesheets (`/time-tracking/timesheets`):** Daily and weekly timesheet views with submit and recall workflows.
- **Approvals (`/time-tracking/approvals`):** Review pending time entries and approve or reject submissions.
- **Summary (`/time-tracking/summary`):** Project-level and user-level time summaries.

### 10. Analytics (`/analytics`)
- Project dashboard metrics (`/analytics/projects/:projectId/dashboard`) and team workload breakdown (`/analytics/projects/:projectId/workload`).

### 11. Audit Logs (`/audit-log`)
- Paginated system audit logs, personal activity (`/audit-logs/my-activity`), project audit logs, and entity-specific audit trails.

### 12. Notifications (`/notifications`)
- Live unread notification badge in the sidebar (`99+` cap).
- Paginated notifications list, mark single/all as read, delete read or individual notifications, and deadline check trigger.

---

## API Integration

All HTTP communication goes through a single Axios instance in `src/services/api/axios.ts`:

- **Base URL:** `process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api"`
- **Timeout:** `15000ms`
- **Headers:** `Content-Type: application/json`
- **Error Handling:** `getApiErrorMessage` (`src/utils/api-error.ts`) normalizes string or array error messages from backend responses and handles network/offline errors.

### Service Modules (`src/services/`)

| Service | File | Endpoint Prefix / Routes |
| --- | --- | --- |
| `authService` | `src/services/auth/auth.service.ts` | `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/users/me` |
| `userService` | `src/services/user/user.service.ts` | `/users` |
| `organizationService` | `src/services/organization/organization.service.ts` | `/organizations`, `/organizations/:id`, `/organizations/:id/members` |
| `projectService` | `src/services/project/project.service.ts` | `/projects`, `/projects/:id`, `/projects/:id/members`, `/projects/:id/archive`, `/projects/:id/unarchive` |
| `taskService` | `src/services/task/task.service.ts` | `/tasks`, `/tasks/:id`, `/tasks/:id/status`, `/tasks/:id/assign`, `/tasks/:id/history` |
| `milestoneService` | `src/services/milestone/milestone-service.ts` | `/milestones`, `/milestones/:id`, `/milestones/:id/tasks` |
| `issueService` | `src/services/issue/issue.service.ts` | `/issues`, `/issues/:id`, `/issues/:id/status`, `/issues/:id/assign`, `/issues/:id/history` |
| `commentService` | `src/services/comment/comment-service.ts` | `/comments`, `/comments/task/:taskId`, `/comments/issue/:issueId`, `/comments/history/...` |
| `timeTrackingService` | `src/services/time-tracking/time-tracking-service.ts` | `/time-entries`, `/time-entries/timesheet/...`, `/time-entries/approvals/...`, `/time-entries/summary/...` |
| `analyticsService` | `src/services/analytics/analytics-service.ts` | `/analytics/projects/:projectId/dashboard`, `/analytics/projects/:projectId/workload` |
| `auditLogService` | `src/services/audit-log/audit-log-service.ts` | `/audit-logs`, `/audit-logs/my-activity`, `/audit-logs/projects/:projectId`, `/audit-logs/entities/:entityType/:entityId` |
| `notificationService` | `src/services/notification/notification-service.ts` | `/notifications`, `/notifications/unread-count`, `/notifications/read-all`, `/notifications/:id/read`, `/notifications/read`, `/notifications/check-deadlines` |

---

## Authentication Flow

1. **Session Storage & State (`src/store/auth.store.ts`):**
   - `useAuthStore` uses Zustand's `persist` middleware backed by `sessionStorage` under the key `"project-management-auth"`.
   - Persists `user`, `accessToken`, `refreshToken`, and `isAuthenticated`.

2. **Login Sequence (`src/features/auth/components/login-form.tsx`):**
   - Submits credentials to `POST /auth/login` to obtain `{ accessToken, refreshToken, tokenType }`.
   - Stores tokens in `useAuthStore`, fetches the user profile via `GET /users/me`, saves the full session, and navigates to `/dashboard`.

3. **Route Protection & Hydration (`src/components/layout/dashboard-shell.tsx`):**
   - All `(dashboard)` routes render inside `DashboardShell`.
   - Waits for `useAuthStore.persist` hydration before evaluating auth state.
   - If no `accessToken` is present after hydration, redirects to `/login`.
   - When hydrated and authenticated, refreshes the current user via `GET /users/me` and fetches the unread notification count.

4. **Automatic Token Refresh (`src/services/api/axios.ts`):**
   - **Request interceptor:** Attaches `Authorization: Bearer <accessToken>` to outgoing requests when a token exists.
   - **Response interceptor:** On `401 Unauthorized` (excluding `/auth/login`, `/auth/refresh`, `/auth/logout`, and already-retried requests):
     - Uses a shared `refreshPromise` lock so concurrent failing requests trigger only one `POST /auth/refresh` call.
     - Updates tokens in `useAuthStore` and retries the original request with the new access token.
     - If `refreshToken` is missing or refresh fails, clears the session (`clearSession()`).

5. **Logout:**
   - Calls `POST /auth/logout` with `refreshToken` (best-effort), clears `useAuthStore`, resets all domain Zustand stores (`organization`, `project`, `task`, `milestone`, `issue`, `timeTracking`, `notification`, `analytics`, `auditLog`, `ui`), and redirects to `/login`.

6. **Role-Based Permissions (`src/lib/permissions.ts`):**
   - Combines global `UserRole` and per-project `ProjectRole` via `getEffectiveProjectRole(...)` to gate UI actions such as managing organizations, projects, members, tasks, issues, and milestones.

---

## Architecture

The application follows a **layered, feature-modular architecture** on top of the Next.js App Router:

1. **Routing Layer (`src/app/`):**
   - Uses route groups `(auth)` for public pages and `(dashboard)` for authenticated pages sharing `DashboardShell`.
   - Page files are thin wrappers that render feature page components from `src/features/`.

2. **Feature Layer (`src/features/`):**
   - Each domain (`projects`, `tasks`, `issues`, `milestones`, `time-tracking`, `analytics`, `audit-logs`, `notifications`, `organizations`, `comment`, `auth`) encapsulates its own UI components, custom hooks (`use-*.ts`), and feature-specific types.

3. **State Management Layer (`src/store/` & `src/utils/store.ts`):**
   - Domain stores are created using a generic `createResourceStore` factory (`src/utils/store.ts`) that auto-generates typed `set<Field>` setters and a `reset()` action for clean logout teardown.
   - Auth state (`auth.store.ts`) and UI state (`ui.store.ts`) are managed separately.

4. **Service & Type Layer (`src/services/`, `src/types/`):**
   - Typed Axios service objects isolate HTTP details from hooks and components, backed by shared TypeScript contracts in `src/types/`.

5. **Shared UI & Utilities (`src/components/`, `src/constants/`, `src/lib/`, `src/utils/`):**
   - Consistent Tailwind CSS v4 components, centralized status/priority badge mappings, permission helpers, and validation utilities.
