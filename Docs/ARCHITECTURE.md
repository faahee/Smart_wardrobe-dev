# System Architecture

This document explains how the different parts of Project Valluge work together.

---

## 🏗️ High-Level Overview

```mermaid
graph TD
    subgraph User
        Browser[User's Browser]
    end

    subgraph "Frontend (Netlify)"
        NextJS[Next.js App]
    end

    subgraph "Backend ML (Hugging Face)"
        FastAPI[FastAPI Server]
        YOLO[YOLOv8 Detector]
        CLIP[CLIP Classifier]
        Rembg[rembg Background Removal]
        Gemini[Google Gemini 2.5 Pro]
    end

    subgraph "Database (Supabase)"
        Auth[Supabase Auth]
        DB[(PostgreSQL DB)]
        Storage[Supabase Storage]
    end

    Browser --> NextJS
    NextJS -- "Auth & Data" --> Auth
    NextJS -- "CRUD Operations" --> DB
    NextJS -- "Image Uploads" --> Storage
    NextJS -- "/process/ & /stylist/" --> FastAPI
    FastAPI --> YOLO
    FastAPI --> CLIP
    FastAPI --> Rembg
    FastAPI --> Gemini
```

---

## 🔗 Component Communication

### 1. Frontend ↔ Supabase (Direct)
The Next.js frontend communicates directly with Supabase for:
- **Authentication**: User signup, login, session management.
- **Database**: Reading/writing `items`, `outfits`, `calendar_entries`.
- **Storage**: Uploading and retrieving clothing images.

### 2. Frontend → Backend (API Calls)
For AI-powered features, the frontend sends requests to the FastAPI backend:

| Endpoint | Purpose |
|---|---|
| `POST /process/` | Upload an image for auto-tagging (YOLO/CLIP) and background removal. |
| `POST /stylist/chat` | Send a user query + wardrobe items to get outfit suggestions from Gemini. |
| `POST /stylist/warmup` | Pre-cache images to speed up the Stylist's response. |

### 3. Backend → Gemini (AI Vision)
The `/stylist/chat` endpoint sends a request to **Google Gemini 2.5 Pro** with:
- The user's text query (e.g., "What should I wear to a casual dinner?").
- **Base64-encoded images** of their wardrobe items.

Gemini analyzes the images and returns a structured JSON response with outfit suggestions.

---

## 📁 Key Files

| Component | Path | Description |
|---|---|---|
| Frontend Entry | `frontend/app/page.tsx` | Landing page. |
| Dashboard Layout | `frontend/app/(dashboard)/layout.tsx` | Shared layout for authenticated pages. |
| Backend API | `backend/api.py` | Main FastAPI server with all endpoints. |
| ML Logic | `backend/logic/final.py` | YOLO, CLIP, rembg, and color extraction. |
| AI Stylist Logic | `backend/logic/stylist.py` | Gemini integration for outfit suggestions. |
