# 🌱 PlantAid - Plant Disease Detection

**Final Term Project - CSBU103: Website Design and Development**

## 📋 Project Overview

PlantAid is a modern web application that uses AI to identify plant diseases from leaf images and provides treatment recommendations powered by Large Language Models. Simply upload a photo of a plant leaf, and the AI will analyze it to detect diseases, assess severity, and provide actionable treatment recommendations.

## ✨ Features

### 🔐 Authentication & Security
- **User Registration** - Create an account with email and password
- **Login/Logout** - Secure authentication with session management
- **Password Recovery** - Forgot password flow with email reset links
- **Session Expiry Handling** - Automatic detection and modal notification for expired sessions
- **Logout Confirmation** - Confirmation modal to prevent accidental logouts
- **Protected Routes** - Secure access to authenticated-only pages

### 📸 Disease Detection
- **Image Upload** - Drag-and-drop or click to upload leaf images
- **AI-Powered Analysis** - Uses Gemma 3 27B for accurate disease classification
- **Leaf Detection** - Validates if the uploaded image contains a plant leaf
- **Disease Identification** - Identifies specific plant diseases from images
- **Confidence Scores** - Shows AI confidence level for each diagnosis
- **Severity Assessment** - Rates disease severity (Low, Medium, High)
- **Smart Recommendations** - AI-generated treatment suggestions (3-4 actionable steps)

### 📊 Dashboard & History
- **Overview Statistics** - Visual cards showing total diagnoses, diseases detected, and trends
- **Diagnosis History** - Complete list of all past plant scans with filtering
- **Type-Based Filtering** - Filter diagnoses by status: All, Diseased, Healthy, No-Leaf
- **Detailed View Modal** - Click any diagnosis to see full details and recommendations
- **Delete Functionality** - Remove individual diagnoses with confirmation
- **Quick Actions** - Start new detection directly from dashboard

### 🎨 User Interface
- **Responsive Design** - Optimized for desktop, tablet, and mobile devices
- **Modern Aesthetics** - Clean, professional UI with smooth animations
- **Mobile Navigation** - Hamburger menu with slide-out drawer for mobile
- **User Profile Dropdown** - Quick access to account actions
- **Toast Notifications** - Real-time feedback for user actions
- **Loading States** - Skeleton loaders and spinners for better UX

### 📄 Informational Pages
- **Home Page** - Landing page with hero section and feature highlights
- **Solution Page** - Explains how the detection process works
- **About Page** - Information about the project and team
- **Contact Page** - Contact form for user inquiries
- **404 Page** - Custom not found page

## 🛠️ Tech Stack

### Frontend
- **React.js** (Vite) - Fast, modern React development
- **React Router** - Client-side routing and navigation
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful, consistent icons
- **Axios** - HTTP client for API requests

### Backend
- **Node.js + Express** - Server-side runtime and framework
- **Supabase** - PostgreSQL database, authentication, and file storage
- **CORS** - Cross-origin resource sharing

### AI/ML Integration
- **Hugging Face Inference API** - Access to ML models
- **Google Gemma 3 27B** - Vision-language model for plant analysis
- **Custom Prompt Engineering** - Structured JSON output for reliable parsing

## 📁 Project Structure

```
plantaid/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── auth/          # Login, SignUp, Password Reset
│   │   │   ├── common/        # Button, Toast
│   │   │   ├── dashboard/     # Overview cards, Detection cards
│   │   │   ├── home/          # Disease, Solution components
│   │   │   └── layout/        # Header, Footer
│   │   ├── contexts/          # React Context (Auth)
│   │   ├── pages/             # Route pages
│   │   ├── services/          # API service layer
│   │   └── utils/             # Utility functions
│   └── ...
├── server/                    # Express backend (MVC architecture)
│   ├── config/
│   │   └── supabase.js        # Database client initialization
│   ├── models/
│   │   ├── User.js            # Auth-related database operations
│   │   └── Diagnosis.js       # Diagnosis CRUD operations
│   ├── controllers/
│   │   ├── authController.js  # Login, signup, password handlers
│   │   └── diagnosisController.js  # Diagnosis handlers
│   ├── routes/
│   │   ├── authRoutes.js      # /api/auth/* routes
│   │   └── diagnosisRoutes.js # /api/diagnose/* routes
│   ├── services/
│   │   └── aiService.js       # Hugging Face AI integration
│   ├── index.js               # App entry point & middleware
│   └── supabase-schema.sql    # Database schema
└── README.md
```

## 🔗 Live Demo

**Access:** https://plant-aid.vercel.app/

## 📸 Screenshots

<!-- Add screenshots here -->

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm
- Supabase account
- Hugging Face API token

### Installation

1. Clone the repository
```bash
git clone https://github.com/onecot/plantaid.git
cd plantaid
```

2. Install frontend dependencies
```bash
cd client
npm install
```

3. Install backend dependencies
```bash
cd server
npm install
```

4. Set up environment variables
```bash
# server/.env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
HF_TOKEN=your_huggingface_token
```

5. Run the development servers
```bash
# Terminal 1 - Backend
cd server
npm start

# Terminal 2 - Frontend
cd client
npm run dev
```

## 👥 Team Members

| Name | Student ID |
|------|------------|
| Lê Minh Tân | 25560052 |
| Nguyễn Kim Thư | 25560057 |

## 📅 Course Information

- **Course:** CSBU103 - Website Design and Development
- **Year:** 2025
- **Lecturers:** Đặng Lê Bảo Chương, Văn Thiên Luân

## 📄 License

This project is for educational purposes only.