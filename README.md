# 🌱 PlantAid - AI Plant Disease Detection

**Final Term Project - CSBU103: Website Design and Development**

## 📋 Overview

PlantAid uses AI to identify plant diseases from leaf images and provides treatment recommendations. Upload a photo of a plant leaf and get instant disease detection, severity assessment, and actionable treatment suggestions.

The live demo was retired after the course. See the [screenshots](#-screenshots), or [run it yourself](#-docker).

## 📑 Table of Contents

- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#️-tech-stack)
- [Project Structure](#-project-structure)
- [Docker](#-docker)
- [Local Development](#-local-development)
- [Security](#-security)
- [Team](#-team)
- [Course Information](#-course-information)
- [Acknowledgments](#-acknowledgments)

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🔐 **Authentication** | User registration, login, password recovery with email reset |
| 📸 **AI Detection** | Powered by Google Gemma 3 27B vision model via Hugging Face |
| 🎯 **Smart Analysis** | Disease identification, confidence scores, severity rating (Low/Medium/High) |
| 💊 **Treatment** | AI-generated actionable treatment recommendations (3-4 steps) |
| 📊 **Dashboard** | Diagnosis history with filtering (All/Diseased/Healthy/No-Leaf) |
| 📱 **Responsive** | Optimized for desktop, tablet, and mobile devices |

## 📸 Screenshots

| Dashboard | Detection Results |
|-----------|-------------------|
| ![Dashboard](screenshots/dashboard.jpg) | ![Detection](screenshots/detection.jpg) |

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | React.js (Vite) | Fast, modern UI development |
| | Tailwind CSS | Utility-first styling |
| | React Router | Client-side navigation |
| **Backend** | Node.js + Express | REST API server |
| | Supabase | PostgreSQL database + Auth |
| **AI** | Hugging Face API | ML model inference |
| | Google Gemma 3 27B | Vision-language model |
| **DevOps** | Docker | Containerization |
| | GitHub Actions | Lint, tests, build and Docker check |

## 📁 Project Structure

```
plantaid/
├── client/                 # React frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React Context (Auth)
│   │   ├── pages/          # Route pages
│   │   └── utils/          # Helper functions
│   └── Dockerfile
├── server/                 # Express backend
│   ├── controllers/        # Route handlers
│   ├── middleware/         # Access token check
│   ├── models/             # Database operations
│   ├── routes/             # API routes
│   ├── services/           # AI integration
│   ├── test/               # API tests (fake Supabase, no credentials needed)
│   └── Dockerfile
└── docker-compose.yml
```

## 🐳 Docker

You need a [Supabase](https://supabase.com) project and a [Hugging Face](https://huggingface.co/settings/tokens) token.

1. Run [`server/supabase-schema.sql`](server/supabase-schema.sql) in the Supabase SQL editor.
2. In Supabase, go to **Authentication > URL Configuration** and allow `http://localhost:3001/reset-password`.
3. Start the app:

```bash
git clone https://github.com/onecot/plantaid.git
cd plantaid
cp server/.env.example server/.env   # then fill in the values
docker compose up --build
```

Open http://localhost:3001.

| Service | Image | Port | Description |
|---------|-------|------|-------------|
| **client** | `nginx:alpine` | 3001 | Serves the React build and forwards `/api` to the server |
| **server** | `node:22-alpine` | 3000 | Express API |

![Architecture Diagram](architecture_diagram.png)

### Environment Variables

Set these in `server/.env`.

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | ✅ | Supabase project URL |
| `SUPABASE_ANON_KEY` | ✅ | Supabase public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service key. Keep it secret |
| `HF_TOKEN` | ✅ | Hugging Face API token |
| `HF_MODEL` | | Another vision model. Default: `google/gemma-3-27b-it:nebius` |
| `ALLOWED_ORIGIN` | | Origins allowed to call the API. Default: `http://localhost:5173` |
| `CLIENT_URL` | | Client address used in password reset emails. Use `http://localhost:3001` with Docker |

## 🚀 Local Development

Requires Node.js 22 or later and the same `server/.env` file.

```bash
# Terminal 1 - Backend
cd server
npm install
npm run dev  # http://localhost:3000

# Terminal 2 - Frontend
cd client
npm install
npm run dev  # http://localhost:5173
```

Run the checks:

```bash
(cd server && npm test)
(cd client && npm run lint && npm test && npm run build)
```

## 🔒 Security

The server uses the Supabase service key, which bypasses Row Level Security. For this reason:

- Every private route checks the access token in `middleware/requireAuth.js`.
- Controllers take the user ID from the verified token, never from the request.
- Each login uses its own Supabase client, so sessions are never shared between users.

## 👥 Team

| Name | Student ID | Role |
|------|------------|------|
| Lê Minh Tân ([@onecot](https://github.com/onecot)) | 25560052 | Full-stack Developer |
| Nguyễn Kim Thư ([@Nqkimthu](https://github.com/Nqkimthu)) | 25560057 | Full-stack Developer |

## 📅 Course Information

| | |
|-|-|
| **Course** | CSBU103 - Website Design and Development |
| **Term** | 1st Term, 2025 |
| **Lecturers** | Đặng Lê Bảo Chương, Văn Thiên Luân |

## 🙏 Acknowledgments

Thanks to the **GitHub Student Developer Pack** for the DigitalOcean credits and the domain used during the course.

---

*This project is for educational purposes only.*
