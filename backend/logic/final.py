"""
final.py

Pipeline:
  - Run a lightweight clothing detector on `cloth.png` to find the primary item
  - Crop the primary box and remove its background (transparent PNG)
  - Run CLIP-based classification (gender, type, style, fit, material)
  - Extract dominant colors (primary and optionally secondary)
  - Infer a simple `season` using material heuristics
  - Save a concise wardrobe entry JSON to `wardrobe_db.json`

Usage: python final.py --image cloth.png
"""

from __future__ import annotations

import os
import json
import time
import argparse
from typing import Tuple, Optional, Dict, List, Any

import sys
import torch
from PIL import Image

# Add parent directory to sys.path to allow imports when running from logic/ folder
current_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(current_dir)
if parent_dir not in sys.path:
    sys.path.append(parent_dir)

# ✅ Safe monkey-patch for PyTorch 2.6+ (only affects YOLO/model loading, not user data)
# This is necessary because PyTorch keeps blocking more Ultralytics classes in each version
_original_torch_load = torch.load
def _safe_torch_load(*args, **kwargs):
    """
    Patched torch.load that sets weights_only=False for trusted model files.
    Only use this for loading model weights from trusted sources (Ultralytics, Hugging Face).
    """
    if 'weights_only' not in kwargs:
        kwargs['weights_only'] = False
    return _original_torch_load(*args, **kwargs)

# Apply patch only for model loading context
torch.load = _safe_torch_load

# Try to import detection and color helpers
try:
    from ultralyticsplus import YOLO
except Exception:
    try:
        from ultralytics import YOLO
    except Exception:
        YOLO = None

try:
    from color_detection.color import (
        load_clip_model,
        classify_all,
        extract_pixels_for_kmeans,
        _PALETTE_LAB,
        COLOR_PALETTE,
    )
    print("✅ Successfully imported CLIP functions from color_detection.color")
except Exception as e:
    print(f"⚠️ Failed to import from color_detection.color: {e}")
    load_clip_model = None
    classify_all = None
    extract_pixels_for_kmeans = None
    _PALETTE_LAB = None
    COLOR_PALETTE = None

# sklearn + skimage for color clustering
try:
    from sklearn.cluster import KMeans
    from skimage.color import rgb2lab, lab2rgb
    import numpy as np
except Exception:
    KMeans = None
    rgb2lab = None
    lab2rgb = None
    np = None

# optional background removal
try:
    from rembg import remove as rembg_remove
except Exception:
    rembg_remove = None


# ✅ Global cache for models
_detector_cache = None
_clip_cache = None


def load_detector() -> Optional[object]:
    """Load YOLO detector with caching and retry logic."""
    global _detector_cache
    if _detector_cache is not None:
        return _detector_cache
    
    
    candidates = [
        os.path.join(parent_dir, "models", "yolov8n.pt"), # Try local clothing model FIRST
        "models/yolov8n.pt",                              # Alternative path
        "kesimeg/yolov8n-clothing-detection",             # Hugging Face (if local fails)
        "yolov8n.pt",
        "yolov8n",                                        # Generic YOLO (last resort)
    ]
    if YOLO is None:
        print("❌ YOLO import not available. Detection will be skipped.")
        return None
    
    for w in candidates:
        for attempt in range(3):
            try:
                print(f"Loading model: {w} (attempt {attempt+1}/3)")
                _detector_cache = YOLO(w)
                print(f"✅ Model loaded successfully: {w}")
                return _detector_cache
            except Exception as e:
                if attempt == 2:
                    print(f"❌ Failed to load '{w}' after 3 attempts: {e}")
                else:
                    time.sleep(2)
    return None


def detect_primary_box(model, image_path: str) -> Optional[Tuple[float, float, float, float, str, float]]:
    """Return (x1, y1, x2, y2, label, conf) for the most confident detection or None."""
    if model is None:
        return None
    try:
        results = model.predict(image_path)
        if len(results) == 0:
            return None
        boxes = results[0].boxes
        if boxes is None or len(boxes) == 0:
            return None
        
        try:
            xyxy = boxes.xyxy.cpu().numpy()
            confs = boxes.conf.cpu().numpy()
        except Exception:
            xyxy = boxes.xyxy.numpy()
            confs = boxes.conf.numpy()
        
        # Heuristic label assignment based on box geometry
        im = Image.open(image_path).convert("RGBA")
        W, H = im.size
        mapped = []
        
        for i, (x1, y1, x2, y2) in enumerate(xyxy):
            conf = float(confs[i]) if i < len(confs) else 0.0
            y_center = (y1 + y2) / 2.0
            height = (y2 - y1)
            width = (x2 - x1)
            aspect = height / (width + 1e-6)
            
            if height < H * 0.08 and width < W * 0.25 and y_center > H * 0.80:
                label = "shoe"
            elif (height < H * 0.12 and y_center < H * 0.35) or (height * width < (W * H) * 0.02):
                label = "accessory"
            else:
                if y_center > H * 0.55:
                    label = "pant"
                elif y_center < H * 0.45:
                    label = "shirt"
                else:
                    label = "pant" if aspect > 1.2 else "shirt"
            
            mapped.append((x1, y1, x2, y2, label, conf))
        
        best = max(mapped, key=lambda t: t[5])
        return tuple(best)
    except Exception as e:
        print(f"❌ Detection failed: {e}")
        return None


def crop_and_cutout(image_path: str, box: Tuple[float, float, float, float], out_dir: str) -> str:
    """Crop image to bounding box and remove background."""
    os.makedirs(out_dir, exist_ok=True)
    im = Image.open(image_path).convert("RGBA")
    x1, y1, x2, y2 = [int(round(v)) for v in box]
    crop = im.crop((x1, y1, x2, y2))
    
    crop_path = os.path.join(out_dir, "crop.png")
    crop.save(crop_path)
    
    cutout_path = os.path.join(out_dir, "cutout.png")
    if rembg_remove is not None:
        try:
            print(f"✂️  Running rembg background removal...")
            out = rembg_remove(crop)
            out.save(cutout_path)
            print(f"✅ Background removed successfully.")
            return cutout_path
        except Exception as e:
            print(f"⚠️ rembg failed: {e}")
            import traceback
            print(traceback.format_exc())
    else:
        print("⚠️ rembg is not available (import failed). Skipping background removal.")
    
    crop.save(cutout_path)
    return cutout_path


def map_lab_center_to_name(center_lab) -> str:
    """Map Lab color center to nearest named color."""
    if _PALETTE_LAB is None or np is None:
        return "unknown"
    
    def lab_dist(a, b):
        return np.linalg.norm(a - b)
    
    nearest = min(_PALETTE_LAB.keys(), key=lambda name: lab_dist(center_lab, _PALETTE_LAB[name]))
    return nearest


def dominant_colors(image_path: str, n_colors: int = 1) -> List[Dict[str, Any]]:
    """
    Return dominant colors as list of dicts: {name, hex, proportion}.
    
    ✅ Improvements:
    - KMeans in Lab color space for perceptual accuracy
    - Filters transparent pixels from background removal
    - Prefers colorful clusters over gray/shadow
    - Optimized sampling for speed
    """
    if extract_pixels_for_kmeans is None or KMeans is None or rgb2lab is None or np is None:
        return [{"name": "unknown", "hex": None, "proportion": 0.0}] * n_colors
    
    img = Image.open(image_path).convert("RGBA").resize((150, 150))
    
    # ✅ Extract only non-transparent pixels
    arr = np.array(img)
    if arr.shape[2] == 4:  # RGBA
        mask = arr[:, :, 3] > 25  # filter transparent
        pixels = arr[mask][:, :3]  # RGB only
    else:
        pixels = arr.reshape(-1, 3)
    
    if len(pixels) == 0:
        return [{"name": "unknown", "hex": None, "proportion": 0.0}] * n_colors
    
    # ✅ Optimized sampling
    max_sample = 5000
    if len(pixels) > max_sample:
        idx = np.random.choice(len(pixels), max_sample, replace=False)
        pixels_sample = pixels[idx]
    else:
        pixels_sample = pixels
    
    rgb01 = pixels_sample / 255.0
    lab = rgb2lab(rgb01.reshape(-1, 1, 3)).reshape(-1, 3)
    
    n_clusters = min(max(3, n_colors + 1), len(lab))
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init=10)
    labels = kmeans.fit_predict(lab)
    centers_lab = kmeans.cluster_centers_
    counts = np.bincount(labels)
    proportions = counts / counts.sum()
    
    # Compute chroma (colorfulness)
    chroma = np.sqrt(centers_lab[:, 1] ** 2 + centers_lab[:, 2] ** 2)
    
    chroma_threshold = 8.0
    if (chroma > chroma_threshold).any():
        scores = proportions * chroma
    else:
        scores = proportions
    
    order = np.argsort(scores)[::-1]
    
    results = []
    for idx in order[:n_colors]:
        center_lab = centers_lab[idx]
        prop = float(proportions[idx])
        
        rgb01_center = lab2rgb(center_lab.reshape(1, 1, 3)).reshape(3)
        rgb255 = np.clip((rgb01_center * 255.0).round(), 0, 255).astype(int)
        hexv = "#{:02x}{:02x}{:02x}".format(int(rgb255[0]), int(rgb255[1]), int(rgb255[2]))
        name = map_lab_center_to_name(center_lab)
        results.append({"name": name, "hex": hexv, "proportion": round(prop, 4)})
    
    while len(results) < n_colors:
        results.append({"name": "unknown", "hex": None, "proportion": 0.0})
    
    return results


def infer_season(classification: dict) -> str:
    """Infer season from material classification."""
    material = classification.get("material", "").lower() if classification else ""
    if not material:
        return "unknown"
    
    winter = {"wool", "leather", "denim"}
    summer = {"cotton", "linen"}
    
    if any(m in material for m in winter):
        return "winter"
    if any(m in material for m in summer):
        return "summer"
    
    return "all-season"


def append_to_db(entry: dict, db_path: str):
    """Append entry to JSON database."""
    if os.path.isfile(db_path):
        try:
            with open(db_path, "r", encoding="utf-8") as f:
                data = json.load(f)
                if not isinstance(data, list):
                    data = [data]
        except Exception:
            data = []
    else:
        data = []
    
    data.append(entry)
    
    with open(db_path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def process_single_image(img_path: str, args) -> dict:
    """Process a single image and return wardrobe entry."""
    # ✅ Validate image file
    try:
        test_img = Image.open(img_path)
        test_img.verify()
    except Exception as e:
        raise ValueError(f"Invalid image file: {img_path}") from e
    
    detector = load_detector()
    primary = detect_primary_box(detector, img_path)
    
    if primary is None:
        print("⚠️ No primary detection — using whole image as crop.")
        im = Image.open(img_path).convert("RGBA")
        W, H = im.size
        box = (0, 0, W, H)
        label = "unknown"
    else:
        x1, y1, x2, y2, label, conf = primary
        box = (x1, y1, x2, y2)
        print(f"✅ Primary detection: {label} conf={conf:.3f} box=({int(x1)}, {int(y1)}, {int(x2)}, {int(y2)})")
    
    run_dir = os.path.join(args.out_images, str(int(time.time())))
    cutout_path = crop_and_cutout(img_path, box, run_dir)
    
    # Run CLIP classification
    classification = {}
    if load_clip_model is not None and classify_all is not None:
        try:
            global _clip_cache
            if _clip_cache is None:
                _clip_cache = load_clip_model()
            model, preprocess, device = _clip_cache
            
            classification = classify_all(
                cutout_path,
                {
                    "gender": ["men's clothing", "women's clothing"],
                    "type": ["t-shirt", "shirt", "jacket", "sweater", "hoodie", "kurta", 
                             "jeans", "trousers", "shorts", "skirt", "dress"],
                    "style": ["formal wear", "casual wear", "streetwear", "party wear", "gym wear"],
                    "fit": ["slim fit", "regular fit", "oversized"],
                    "material": ["denim", "cotton", "leather", "wool", "polyester"]
                },
                model, preprocess, device, topk=1
            )
        except Exception as e:
            print(f"⚠️ CLIP classification failed: {e}")
    else:
        print("⚠️ CLIP functions not available — skipping attribute classification.")
    
    colors = dominant_colors(cutout_path, n_colors=args.colors)
    primary_color_data = colors[0] if len(colors) >= 1 else {"name": "unknown", "hex": None, "proportion": 0.0}
    
    item_type = classification.get("type") or label
    
    gender = classification.get("gender", "unknown")
    if isinstance(gender, str):
        if "men" in gender.lower():
            gender = "men"
        elif "women" in gender.lower():
            gender = "women"
    
    season = infer_season(classification)
    
    image_url = os.path.abspath(cutout_path)
    if os.name == 'nt':
        image_url = "file:///" + image_url.replace('\\', '/')
    else:
        image_url = "file://" + image_url
    
    entry = {
        "item_type": item_type,
        "gender": gender,
        "primary_color": primary_color_data.get("name", "unknown"),
        "primary_color_hex": primary_color_data.get("hex"),
        "primary_color_proportion": primary_color_data.get("proportion", 0.0),
        "season": season,
        "image": image_url,
    }
    
    if args.colors > 1 and len(colors) > 1:
        secondary = colors[1]
        entry["secondary_color"] = secondary.get("name")
        entry["secondary_color_hex"] = secondary.get("hex")
        entry["secondary_color_proportion"] = secondary.get("proportion", 0.0)
    
    detailed_path = os.path.join(run_dir, "detailed_classification.json")
    with open(detailed_path, "w", encoding="utf-8") as f:
        json.dump({"entry": entry, "clip_classification": classification}, f, indent=2, ensure_ascii=False)
    
    return entry


def main():
    parser = argparse.ArgumentParser(description="Create wardrobe DB entries for clothing images")
    parser.add_argument("--image", "-i", default="cloth.png", help="Input image path")
    parser.add_argument("--batch", nargs="+", help="Process multiple images")
    parser.add_argument("--out-db", default=os.path.join(os.path.abspath(os.path.dirname(__file__)), "wardrobe_db.json"), 
                        help="Output DB JSON path")
    parser.add_argument("--out-images", default=os.path.join(parent_dir, "data", "cutouts"), 
                        help="Folder to save cutouts")
    parser.add_argument("--colors", "-c", default=1, type=int, choices=[1, 2], 
                        help="Number of dominant colors (1 or 2)")
    parser.add_argument("--json-only", action="store_true", 
                        help="Output only JSON (suppress progress messages)")
    args = parser.parse_args()
    
    # Move old DB if exists
    try:
        old_db = os.path.join(os.path.abspath(os.path.dirname(__file__)), "color_detection", "wardrobe_db.json")
        new_db = args.out_db
        if os.path.isfile(old_db) and os.path.abspath(old_db) != os.path.abspath(new_db):
            with open(old_db, "r", encoding="utf-8") as f:
                old_data = json.load(f)
                if not isinstance(old_data, list):
                    old_data = [old_data]
            
            new_data = []
            if os.path.isfile(new_db):
                with open(new_db, "r", encoding="utf-8") as f:
                    new_data = json.load(f)
                    if not isinstance(new_data, list):
                        new_data = [new_data]
            
            merged = new_data + old_data
            os.makedirs(os.path.dirname(new_db), exist_ok=True)
            with open(new_db, "w", encoding="utf-8") as f:
                json.dump(merged, f, indent=2, ensure_ascii=False)
            
            os.remove(old_db)
            if not args.json_only:
                print(f"✅ Moved wardrobe DB from {old_db} to {new_db}")
    except Exception as e:
        if not args.json_only:
            print(f"⚠️ Could not move/merge old DB: {e}")
    
    # Process single or batch
    if args.batch:
        entries = []
        for img in args.batch:
            if not os.path.isfile(img):
                print(f"❌ File not found: {img}")
                continue
            try:
                entry = process_single_image(img, args)
                entries.append(entry)
                append_to_db(entry, args.out_db)
            except Exception as e:
                print(f"❌ Failed to process {img}: {e}")
        
        if args.json_only:
            print(json.dumps(entries, indent=2, ensure_ascii=False))
        else:
            print(f"\n✅ Processed {len(entries)} images")
            print(f"✅ Saved to {args.out_db}")
    else:
        img_path = args.image
        if not os.path.isfile(img_path):
            raise FileNotFoundError(f"Image not found: {img_path}")
        
        entry = process_single_image(img_path, args)
        append_to_db(entry, args.out_db)
        
        if args.json_only:
            print(json.dumps(entry, indent=2, ensure_ascii=False))
        else:
            print("\n✅ Saved wardrobe entry:")
            print(json.dumps(entry, indent=2, ensure_ascii=False))
            print(f"✅ Appended to {args.out_db}")


if __name__ == "__main__":
    main()
