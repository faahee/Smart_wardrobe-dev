from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
import time
import shutil
import torch
from PIL import Image
import json
import base64

# --- 1. Fix for PyTorch 2.6+ Security (Same as final.py) ---
_original_torch_load = torch.load
def _patched_torch_load(*args, **kwargs):
    if 'weights_only' not in kwargs:
        kwargs['weights_only'] = False
    return _original_torch_load(*args, **kwargs)
torch.load = _patched_torch_load

# --- 2. Import Logic from final.py ---
# We import functions directly from the logic/ folder
try:
    from logic.final import (
        load_detector,
        detect_primary_box,
        crop_and_cutout,
        dominant_colors,
        infer_season,
        load_clip_model,
        classify_all
    )
except ImportError as e:
    raise ImportError(f"Could not find logic/final.py: {e}")

app = FastAPI(title="Wardrobe ML API")

# Load environment variables
from dotenv import load_dotenv
import os

load_dotenv()

# Get allowed origins from env (default to localhost:3000 if not set)
origins_str = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000")
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global models (loaded lazily on first request)
_DETECTOR_LOADED = False
_CLIP_LOADED = False
DETECTOR = None
CLIP_MODEL = None
CLIP_PREPROCESS = None
CLIP_DEVICE = None

def ensure_models_loaded():
    """Lazy load models on first API call"""
    global _DETECTOR_LOADED, _CLIP_LOADED, DETECTOR, CLIP_MODEL, CLIP_PREPROCESS, CLIP_DEVICE
    
    if not _DETECTOR_LOADED:
        DETECTOR = load_detector()
        _DETECTOR_LOADED = True
    
    if not _CLIP_LOADED and load_clip_model is not None:
        try:
            CLIP_MODEL, CLIP_PREPROCESS, CLIP_DEVICE = load_clip_model()
            _CLIP_LOADED = True
        except Exception as e:
            print(f"⚠️ Failed to load CLIP model: {e}")
            _CLIP_LOADED = True  # Mark as attempted

# Create temp directories
TEMP_UPLOAD_DIR = "data/temp_uploads"
TEMP_OUTPUT_DIR = "data/cutouts"
os.makedirs(TEMP_UPLOAD_DIR, exist_ok=True)
os.makedirs(TEMP_OUTPUT_DIR, exist_ok=True)

@app.get("/")
async def root():
    return {"status": "online", "message": "Wardrobe ML API is running"}

@app.get("/health")
async def health():
    return {
        "status": "healthy",
        "detector_loaded": _DETECTOR_LOADED,
        "clip_loaded": _CLIP_LOADED
    }

@app.post("/process/")
async def process_image(file: UploadFile = File(...)):
    print(f"\n🔥 Received image processing request: {file.filename}")
    
    # Ensure models are loaded
    ensure_models_loaded()
    
    # 1. Save uploaded file temporarily
    file_extension = os.path.splitext(file.filename)[1]
    temp_filename = f"upload_{int(time.time())}{file_extension}"
    temp_path = os.path.join(TEMP_UPLOAD_DIR, temp_filename)
    
    with open(temp_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    try:
        # 2. Run Detection
        primary = detect_primary_box(DETECTOR, temp_path)
        if primary is None:
            # Fallback to whole image
            im = Image.open(temp_path).convert("RGBA")
            W, H = im.size
            box = (0, 0, W, H)
            label = "unknown"
        else:
            x1, y1, x2, y2, label, conf = primary
            box = (x1, y1, x2, y2)

        # 3. Create Cutout (Background Removal)
        run_id = str(int(time.time()))
        run_dir = os.path.join(TEMP_OUTPUT_DIR, run_id)
        cutout_path = crop_and_cutout(temp_path, box, run_dir)

        # 4. CLIP Classification
        classification = classify_all(
            cutout_path, 
            {
                "gender": ["men's clothing", "women's clothing"],
                "type": ["t-shirt", "shirt", "jacket", "sweater", "hoodie", "kurta", "jeans", "trousers", "shorts", "skirt", "dress"],
                "style": ["formal wear", "casual wear", "streetwear", "party wear", "gym wear"],
                "fit": ["slim fit", "regular fit", "oversized"],
                "material": ["denim", "cotton", "leather", "wool", "polyester"]
            }, 
            CLIP_MODEL, CLIP_PREPROCESS, CLIP_DEVICE, topk=1
        )

        # 5. Dominant Colors
        colors = dominant_colors(cutout_path, n_colors=2)
        primary_c = colors[0] if len(colors) >= 1 else {"name": "unknown", "hex": None}
        secondary_c = colors[1] if len(colors) >= 2 else None

        # 6. Normalize Results
        item_type = classification.get("type", label)
        gender = classification.get("gender", "unknown")
        if "men" in gender.lower(): gender = "men"
        elif "women" in gender.lower(): gender = "women"
        
        season = infer_season(classification)

        
        # 7. Encode processed image as base64 for frontend
        with open(cutout_path, "rb") as img_file:
            processed_image_base64 = base64.b64encode(img_file.read()).decode('utf-8')
        
        # Construct final dict (matching your expected structure)
        result = {
            "success": True,
            "data": {
                "item_type": item_type,
                "gender": gender,
                "primary_color": primary_c.get("name"),
                "primary_color_hex": primary_c.get("hex"),
                "season": season,
                "classification": classification,
                "processed_image": processed_image_base64  # Base64 encoded cutout
            }
        }
        
        if secondary_c:
            result["data"]["secondary_color"] = secondary_c.get("name")
            result["data"]["secondary_color_hex"] = secondary_c.get("hex")

        return result


        return result


    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"\n❌ ERROR in /process/:")
        print(error_details)
        raise HTTPException(status_code=500, detail=f"{str(e)}\n\nFull traceback:\n{error_details}")
    finally:
        # Cleanup input file (we keep the cutout output in TEMP_OUTPUT_DIR)
        if os.path.exists(temp_path):
            os.remove(temp_path)

# -------------------------------------------------------------------------
#  AI STYLIST ENDPOINT (Chat)
# -------------------------------------------------------------------------
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from logic.stylist import generate_outfit_suggestion

class WardrobeItem(BaseModel):
    id: str
    name: Optional[str] = "Unknown Item"
    category: Optional[str] = "unknown"
    color: Optional[str] = "unknown"
    brand: Optional[str] = None
    season: Optional[str] = "any"
    image_url: Optional[str] = None

class StylistRequest(BaseModel):
    query: str
    wardrobe_items: List[WardrobeItem]

@app.post("/stylist/chat")
async def chat_with_stylist(request: StylistRequest):
    """
    Get outfit suggestions from Gemini based on wardrobe.
    """
    try:
        print(f"💬 Stylist Query: '{request.query}' with {len(request.wardrobe_items)} items")
        
        response = generate_outfit_suggestion(request.query, request.wardrobe_items)
        
        if "error" in response:
             # If error is about API key, return specific status but let frontend handle it gracefully
             if "API Key" in response["error"]:
                 return {
                     "success": False, 
                     "error": "API_KEY_MISSING",
                     "message": "AI Stylist is sleeping. Please wake up the developer to add the API Key! 😴"
                 }
             raise HTTPException(status_code=503, detail=response["error"])

        return {
            "success": True,
            "data": response
        }
        
    except Exception as e:
        print(f"❌ Stylist Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import BackgroundTasks

class WarmupRequest(BaseModel):
    image_urls: List[str]

@app.post("/stylist/warmup")
async def warmup_cache(request: WarmupRequest, background_tasks: BackgroundTasks):
    """
    Triggers background download of images to populate cache.
    """
    from logic.stylist import warmup_images
    # Run in background so we don't block the frontend
    background_tasks.add_task(warmup_images, request.image_urls)
    return {"status": "Warmup started", "count": len(request.image_urls)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
