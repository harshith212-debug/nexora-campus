# EduSphere — All-in-One Student Learning & Productivity Platform

**EduSphere** is a full-stack student operating system built with **React + TypeScript + Tailwind CSS**, **Java 21 + Spring Boot**, and **PostgreSQL**. Core features work independently of AI, with an optional collapsible AI assistant.

## Prerequisites
- **Java 21+**
- **Node.js 20+** and `npm`
- **PostgreSQL 16** (or use Docker Compose, or run with `--spring.profiles.active=dev` for embedded H2 in PostgreSQL compatibility mode)
- Optional: `gcc` / `g++` for C/C++ execution in the code sandbox (`python` and `javac`/`java` are used for Python and Java).

## Quick Start (Development Mode)

### 1. Start the Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
Backend runs on `http://localhost:8080`.
To use PostgreSQL + MinIO instead of the `dev` profile, start `docker compose up -d` from `edusphere/` and run `mvn spring-boot:run`.

### 2. Start the Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:5173` (proxying `/api` to `http://localhost:8080`).

### 3. Sample Student Account
Click **"Explore with Sample Student Profile"** on the login screen, or sign in with:
- **Email**: `demo@edusphere.edu`
- **Password**: `EduSphere@2026`

## Environment Variables (Backend)
- `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD` — PostgreSQL connection
- `JWT_SECRET` — 256-bit secret key for JWT signing
- `AI_ENABLED` (`true`/`false`), `AI_API_URL`, `AI_API_KEY`, `AI_MODEL` — Optional server-side LLM configuration
- `STORAGE_MODE` (`local`/`s3`), `STORAGE_LOCAL_DIR`, `S3_ENDPOINT`, `S3_BUCKET` — File storage configuration
