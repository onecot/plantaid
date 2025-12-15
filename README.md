# 🌱 PlantAid - AI Plant Disease Detection

**Final Term Project - CSBU103: Website Design and Development**

## 📋 Overview

PlantAid uses AI to identify plant diseases from leaf images and provides treatment recommendations. Upload a photo of a plant leaf and get instant disease detection, severity assessment, and actionable treatment suggestions.

🌐 **Live:** [plantaid.live](http://plantaid.live/)

## ✨ Key Features

- **🔐 Authentication** - User registration, login, password recovery with email reset
- **📸 AI Detection** - Powered by Google Gemma 3 27B vision model via Hugging Face
- **🎯 Smart Analysis** - Disease identification, confidence scores, severity rating
- **💊 Treatment Recommendations** - AI-generated actionable treatment steps
- **📊 Dashboard** - Diagnosis history with filtering (Diseased/Healthy/No-Leaf)
- **📱 Responsive UI** - Optimized for desktop, tablet, and mobile

## 📸 Screenshots

| Dashboard | Detection Results |
|-----------|-------------------|
| ![Dashboard](screenshots/dashboard.png) | ![Detection](screenshots/detection.png) |

## 🛠️ Tech Stack

| Frontend | Backend | AI/Database |
|----------|---------|-------------|
| React.js (Vite) | Node.js + Express | Hugging Face API |
| Tailwind CSS | Supabase (PostgreSQL) | Google Gemma 3 27B |
| React Router | Docker | Supabase Storage |

## 🚀 Deployment

- **Production:** Deployed on **DigitalOcean** Droplet with Docker
- **Domain:** [plantaid.live](http://plantaid.live/)

## 🚀 Quick Start

```bash
# Clone and install
git clone https://github.com/onecot/plantaid.git
cd plantaid

# Setup environment (server/.env)
SUPABASE_URL=your_url
SUPABASE_ANON_KEY=your_key
HF_TOKEN=your_token

# Run with Docker
docker compose up -d

# Or run locally
cd server && npm install && npm start
cd client && npm install && npm run dev
```

## 👥 Team

| Name | Student ID |
|------|------------|
| Lê Minh Tân | 25560052 |
| Nguyễn Kim Thư | 25560057 |

## 📅 Course

- **Course:** CSBU103 - Website Design and Development
- **Year:** 2025
- **Lecturers:** Đặng Lê Bảo Chương, Văn Thiên Luân

## 🙏 Acknowledgments

Special thanks to the **GitHub Student Developer Pack** for providing:
- **$200 DigitalOcean credits** - Cloud hosting for deployment
- **Free .live domain from Name.com** - Custom domain for the project

---

*This project is for educational purposes only.*