---
title: VALLUGE Backend
emoji: 👔
colorFrom: gray
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
short_description: AI Powered Wardrobe Management System
---

# Backend - ML Wardrobe API 🤖

FastAPI server providing AI-powered clothing detection, background removal, and attribute extraction.

---

## 🚀 Quick Start

```bash
# 1. Create and activate virtual environment
python -m venv venv
.\venv\Scripts\Activate  # Windows
# source venv/bin/activate  # Mac/Linux

# 2. Install dependencies
pip install -r requirements.txt
pip install git+https://github.com/openai/CLIP.git

# 3. Run the API server
python api.py
```

Server runs at: **http://localhost:8000**

---

## 📁 Structure

```
backend/
├── api.py              # FastAPI server
├── logic/final.py      # ML pipeline
├── stylist.py          # AI Stylist
├── models/yolov8n.pt   # YOLO weights
├── color_detection/    # CLIP & color extraction
└── data/               # Processed images
```

---

## 🔌 API Endpoints

**`GET /`** - Health check  
**`GET /health`** - Model status  
**`POST /process/`** - Process image

**Example:**
```bash
curl -X POST "http://localhost:8000/process/" -F "file=@shirt.jpg"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "item_type": "sweater",
    "gender": "men",
    "primary_color": "maroon",
    "season": "winter",
    "processed_image": "base64..."
  }
}
```

---

## 🛠️ Tech Stack

- **FastAPI** - Web framework
- **YOLOv8** - Clothing detection
- **OpenAI CLIP** - Attribute classification
- **rembg** - Background removal
- **KMeans** - Color extraction (Lab space)

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| `YOLO import not available` | Activate venv first |
| `CLIP classification failed` | `pip install git+https://github.com/openai/CLIP.git` |
| `rembg failed` | `pip install onnxruntime` |

---

## 📝 CLI Usage

```bash
# Process single image
cd logic
python final.py --image ../shirt.jpg

# Run diagnostics
python diagnose.py
```

---

**Part of Project Valluge - Smart Wardrobe**