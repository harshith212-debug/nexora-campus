# EduSphere REST API Documentation

Base URL: `/api` (JWT Bearer token required for all endpoints except `/api/health`, `/api/auth/register`, `/api/auth/login`, `/api/auth/forgot-password`, `/api/auth/reset-password`).

## Authentication & Profile
- `POST /api/auth/register` — Register a student account
- `POST /api/auth/login` — Authenticate and receive JWT
- `POST /api/auth/forgot-password` — Request a password recovery token
- `POST /api/auth/reset-password` — Reset password using recovery token
- `GET /api/auth/me` — Fetch current student profile & preferences
- `PUT /api/auth/profile` — Update profile, theme, AI toggle, grading scale, attendance rules, dashboard widgets
- `GET /api/auth/export` — Export all user data as JSON
- `DELETE /api/auth/account` — Permanently delete account and all student data

## Dashboard
- `GET /api/dashboard` — Aggregated today's tasks, upcoming exams, assignment deadlines, daily goal progress, weekly activity, recent notes, recent code projects, and subjects.

## Notes, Tasks & Calendar
- `GET/POST /api/notes`, `PUT/DELETE /api/notes/{id}`
- `GET/POST /api/tasks`, `PUT/DELETE /api/tasks/{id}`
- `GET/POST /api/calendar`, `PUT/DELETE /api/calendar/{id}`

## IDE & Sandboxed Compiler
- `GET/POST /api/code/projects`, `PUT/DELETE /api/code/projects/{id}`
- `POST /api/code/run` — Execute `python`, `java`, `c`, or `cpp` in an isolated temporary sandbox with timeout and output limits.

## Mind Maps & Study Planner
- `GET/POST /api/mindmaps`, `PUT/DELETE /api/mindmaps/{id}`
- `GET/POST /api/study-plans`, `PUT/DELETE /api/study-plans/{id}`

## Academics, Flashcards, Quizzes, Projects, Resources, Focus
- `GET/POST /api/academics/subjects`, `PUT/DELETE /api/academics/subjects/{id}`
- `GET/POST /api/flashcards`, `PUT/DELETE /api/flashcards/{id}`
- `GET/POST /api/quizzes`, `PUT/DELETE /api/quizzes/{id}`
- `GET/POST /api/projects`, `PUT/DELETE /api/projects/{id}`
- `GET/POST /api/resources`, `PUT/DELETE /api/resources/{id}`
- `GET/POST /api/focus`

## Files & Optional AI
- `POST /api/files/upload` — Upload PDF or image attachment
- `GET /api/files/{userId}/{fileId}` — Download user's private attachment
- `POST /api/ai/assist` — Optional AI study assistant (uses server-side `AI_API_URL` & `AI_API_KEY` if configured, or offline structured study helper)
