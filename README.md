# PlantAid

Web app for identifying plant diseases from leaf photos and suggesting treatments.

[![React](https://img.shields.io/badge/React-Vite-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-Node_22-101828?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_DB-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)](https://www.docker.com/)

> **Status:** Live demo retired after the course. See screenshots below or run locally with Docker.

[Screenshots](#screenshots) · [Features](#features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Project Structure](#project-structure) · [Course & Team](#course--team)

## Screenshots

| Dashboard | Detection Results |
| --- | --- |
| ![Dashboard](screenshots/dashboard.jpg) | ![Detection](screenshots/detection.jpg) |

## Features

- User registration, login, and password reset via Supabase Auth.
- Leaf disease analysis via Hugging Face (`google/gemma-3-27b-it:nebius` by default), returning model-estimated confidence scores, severity ratings (Low/Medium/High), and 3–4 treatment steps.
- Diagnosis history dashboard with status filters (All / Diseased / Healthy / No-Leaf).
- Responsive layout for desktop, tablet, and mobile.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React (Vite), Tailwind CSS, React Router |
| Backend | Node.js 22, Express, Supabase (PostgreSQL + Auth) |
| Model API | Hugging Face Inference API (Gemma 3 27B) |
| DevOps | Docker Compose, Nginx, GitHub Actions |

## Getting Started

Requires a [Supabase](https://supabase.com) project and a [Hugging Face](https://huggingface.co/settings/tokens) token.

### Docker

1. Run [`server/supabase-schema.sql`](server/supabase-schema.sql) in the Supabase SQL editor.
2. In Supabase, go to **Authentication > URL Configuration** and allow `http://localhost:3001/reset-password`.
3. Configure `server/.env` and start both services:

```bash
git clone https://github.com/onecot/plantaid.git
cd plantaid
cp server/.env.example server/.env   # fill in the values below
docker compose up --build            # http://localhost:3001
```

| Service | Image | Port | Role |
| --- | --- | --- | --- |
| `client` | `nginx:alpine` | 3001 | Serves the React build and proxies `/api` to `server` |
| `server` | `node:22-alpine` | 3000 | Express API |

![Architecture Diagram](architecture_diagram.png)

### Local Development

Requires Node.js >= 22 and the same `server/.env` file.

```bash
# Terminal 1 — backend (:3000)
cd server && npm install && npm run dev

# Terminal 2 — frontend (:5173)
cd client && npm install && npm run dev
```

### Environment Variables (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Yes | Supabase public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key (keep secret) |
| `HF_TOKEN` | Yes | Hugging Face API token |
| `HF_MODEL` | No | Vision model ID (default: `google/gemma-3-27b-it:nebius`) |
| `ALLOWED_ORIGIN` | No | Allowed CORS origins (default: `http://localhost:5173`) |
| `CLIENT_URL` | No | Base URL for password reset emails (`http://localhost:3001` with Docker) |

### Verification

```bash
(cd server && npm test)
(cd client && npm run lint && npm test && npm run build)
```

### Security

The backend uses the Supabase service key (which bypasses Row Level Security), so:
- Every private route validates the bearer token in `server/middleware/requireAuth.js`.
- Controllers read the user ID only from the verified token, never from request parameters.
- Each login uses an isolated Supabase client so sessions are not shared across users.

## Project Structure

- `client/` — React + Vite client and `Dockerfile`
- `server/` — Express API, auth middleware, model service, fake-Supabase tests, and `Dockerfile`
- `docker-compose.yml` — Runs `client` (`:3001`) and `server` (`:3000`)

## Course & Team

- **Course:** CSBU103 — Website Design and Development (BCU × UIT · Term 1)
- **Lecturer:** MSc. Dang Le Bao Chuong
- **Teaching Assistant:** MSc. Van Thien Luan
- **Team:**
  - Le Minh Tan — [@onecot](https://github.com/onecot)
  - Nguyen Kim Thu — [@Nqkimthu](https://github.com/Nqkimthu)
- **Acknowledgments:** GitHub Student Developer Pack (DigitalOcean credits and domain used during the course). Educational project.
