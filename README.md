# Project Valluge - Smart Wardrobe 👗✨

A digital wardrobe management application with **AI-powered clothing detection and background removal**. Built to help you organize your closet, plan outfits, and discover your personal style.

---

## 🌐 Live Demo
**Frontend**: [https://valluge.netlify.app/](https://valluge.netlify.app/)  
**Backend API**: [https://tamizh019-valluge-backend.hf.space](https://tamizh019-valluge-backend.hf.space)

## 📖 Documentation

If you have any doubts about how the application works, how the AI makes decisions, or how to contribute, please refer to our detailed guides in the **[Docs/](./Docs)** folder. It covers our Architecture, ML Pipeline, Database Schema, and more.

---

## 🏗️ Deployment Architecture
The project is deployed using a modern, distributed architecture:
- **Frontend**: Hosted on **Netlify** (Globally distributed CDN)
- **Backend (ML/AI)**: Hosted on **Hugging Face Spaces** (Docker-based, 16GB RAM)
- **Database/Auth**: Powered by **Supabase** (Postgres + Edge Functions)
- **AI Brain**: Google **Gemini 2.5 Pro** Multimodal API


##  Contributors

### Core Team

**Backend & Debugging & AI/ML Development**
- **Tamizh019** - Backend Architecture, ML Pipeline Integration, System Debugging
- **Sanjay** - Backend Development, System Debugging
- **Faheem** - Core AI Logic, YOLO/CLIP Implementation

**Frontend Development**
- **Kubendiran** - UI/UX Implementation, Component Development
- **Kalees** - Frontend Features, State Management
- **Raga Sravya** - Interface Design, User Experience

### Frontend Highlights
Our frontend team has built a stunning **monochrome UI** with premium aesthetics:
- **Smooth animations** using Framer Motion for delightful micro-interactions
- **Drag-and-drop planner** for visual outfit scheduling
- **Real-time data sync** with Supabase for seamless user experience
- **Responsive design** that works beautifully on all devices
- **AI-powered interface** with smart auto-tagging and background removal preview

---

## 🚀 Features

- **AI Auto-Tagging**: Automatically detect clothing type, color, and season using YOLO + CLIP
- **VALLUGE Stylist**: Personal fashion intelligence powered by **Gemini 2.5 Pro (Multimodal)**. It can "see" your clothes and suggest outfits.
- **Visual Planner**: Drag-and-drop outfit scheduling on a calendar
- **Background Removal**: Remove image backgrounds using rembg
- **Performance**: Smart Image Caching & Warmup system for instant AI responses
- **Real-time Data**: Supabase integration for auth and database
- **Monochrome UI**: Premium black & white design with smooth animations

---

## 📂 Project Structure

```
Project_Valluge/
├── backend/              # Python ML API (FastAPI)
│   ├── api.py           # Main API server
│   ├── logic/           # ML processing logic
│   │   └── final.py     # YOLO detection + CLIP classification
│   ├── models/          # AI model weights (yolov8n.pt)
│   ├── data/            # Processed images and temp files
│   └── venv/            # Python virtual environment
│
└── frontend/            # Next.js web application
    ├── app/             # Next.js pages (App Router)
    ├── components/      # React components
    ├── lib/             # Utilities (Supabase client, etc.)
    └── public/          # Static assets
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **Animation**: Framer Motion
- **Language**: TypeScript
- **Backend**: Supabase (Auth & Database)

### Backend (ML)
- **Framework**: FastAPI
- **LLM / Vision**: Google Gemini 2.5 Pro (via `google-generativeai`)
- **Detection**: YOLOv8 (Ultralytics)
- **Classification**: OpenAI CLIP
- **Background Removal**: rembg
- **Color Analysis**: KMeans clustering in Lab color space

---

## 🔧 Setup Instructions

### Prerequisites
- **Node.js** 18+ (for frontend)
- **Python** 3.9+ (for backend)
- **Supabase Account** (for database)

### 1️⃣ Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Setup Environment Variables
# 1. Create a file named ".env.local" in the frontend folder
# 2. Add the following content (you can copy from frontend.env.example):

# NEXT_PUBLIC_SUPABASE_URL=your_project_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
# NEXT_PUBLIC_ML_API_URL=http://localhost:8000

# Run development server
npm run dev
```

Frontend will be available at: **http://localhost:3000**

### 2️⃣ Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\Activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Install CLIP (special installation)
pip install git+https://github.com/openai/CLIP.git

# Setup Environment Variables
# 1. Create a file named ".env" in the backend folder
# 2. Add the following content (you can copy from backend.env.example):

# ALLOWED_ORIGINS=http://localhost:3000
# GEMINI_API_KEY=your_gemini_api_key_here  <-- GET FREE KEY @ aistudio.google.com

# Run API server
python api.py
```

Backend API will be available at: **http://localhost:8000**

---

## 🚀 Deployment

### Backend (Hugging Face)
Since this project uses a monorepo structure, we use `git subtree` to push only the `backend` folder to Hugging Face Spaces:

1. **Commit your changes first**:
   ```bash
   git add .
   git commit -m "Your commit message"
   ```

2. **Push to Hugging Face**:
   ```powershell
   git subtree push --prefix=backend huggingface main
   ```

### Frontend (Netlify)
The frontend is automatically deployed from the `main` branch when you push to GitHub.

---

## 🎯 How to Use

1. **Start both servers** (frontend + backend)
2. **Open the app** at `http://localhost:3000`
3. **Sign up / Login** using Supabase Auth
4. **Add items to your wardrobe**:
   - Click "Add New Item"
   - **Toggle ON** "AI Auto-tagging"
   - Upload a clothing image
   - Watch AI detect type, remove background, and auto-fill fields
5. **Plan outfits** using the visual calendar
6. **Track statistics** on your profile page

---

## 🤝 Team Workflow

We use a **branch-based workflow**. Please work on your designated branch:

- `main` - Production-ready code (protected)
- `dev` - Main development branch
- `frontend` - Frontend-only changes
- `backend` - Backend-only changes

### Making Changes

```bash
# Pull latest changes
git checkout dev
git pull origin dev

# Create your feature branch
git checkout -b feature/your-feature-name

# Make changes, then commit
git add .
git commit -m "feat: your feature description"

# Push to your branch
git push origin feature/your-feature-name
```

Then create a **Pull Request** on GitHub for review.

---

## 🐛 Troubleshooting

### Backend Issues

**Problem**: `YOLO import not available`
- **Solution**: Make sure you're in the virtual environment (`venv`)

**Problem**: `CLIP classification failed`
- **Solution**: Install CLIP via Git: `pip install git+https://github.com/openai/CLIP.git`

**Problem**: `rembg failed`
- **Solution**: Install onnxruntime: `pip install onnxruntime`

### Frontend Issues

**Problem**: Supabase connection error
- **Solution**: Check your `.env.local` file has correct credentials

**Problem**: AI toggle doesn't work
- **Solution**: Make sure backend is running on port 8000

---

## 📄 License

This project is private and maintained by the team.

---

**Built with  for fashion enthusiasts**
