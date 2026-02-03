# ML Pipeline Deep Dive

This document explains the image processing chain that powers the **AI Auto-Tagging** feature.

---

## 🔄 Pipeline Overview

When a user uploads a clothing image with "AI Auto-Tagging" enabled, it goes through this chain:

```mermaid
graph LR
    A[User Uploads Image] --> B{YOLOv8 Detection}
    B --> C[Crop Primary Item]
    C --> D[rembg Background Removal]
    D --> E{CLIP Classification}
    E --> F[KMeans Color Extraction]
    F --> G[Return Structured JSON]
```

---

## 1. YOLOv8 Detection

**File**: `backend/logic/final.py` → `detect_primary_box()`

**Purpose**: Find the primary clothing item in the image.

**How it works**:
- Uses a YOLOv8 model (local or from Hugging Face).
- Returns the bounding box `(x1, y1, x2, y2)` of the most confident detection.
- Uses heuristics to label items as `shirt`, `pant`, `shoe`, or `accessory` based on box geometry.

**Why it's needed**: Real-world photos often have backgrounds, furniture, or multiple items. YOLO isolates the main garment.

---

## 2. Background Removal (rembg)

**File**: `backend/logic/final.py` → `crop_and_cutout()`

**Purpose**: Remove the background from the cropped image.

**How it works**:
- Crops the image to the bounding box from YOLO.
- Uses the `rembg` library (which uses U2Net internally) to remove the background.
- Saves a transparent PNG (cutout).

**Why it's needed**: Clean images without backgrounds lead to better CLIP classification and color extraction.

---

## 3. CLIP Classification

**File**: `backend/logic/final.py` → `classify_all()` (imported from `color_detection.color`)

**Purpose**: Classify attributes like `type`, `style`, `material`, `fit`, and `gender`.

**How it works**:
- Loads OpenAI's CLIP model (`ViT-B/32`).
- For each attribute (e.g., "material"), it compares the image embedding against text embeddings of candidates (e.g., "denim", "cotton", "leather").
- Returns the top-k best matches.

**Example Output**:
```json
{
  "type": "t-shirt",
  "style": "casual wear",
  "material": "cotton",
  "fit": "regular fit",
  "gender": "men's clothing"
}
```

---

## 4. KMeans Color Extraction

**File**: `backend/logic/final.py` → `dominant_colors()`

**Purpose**: Find the primary (and optionally secondary) color of the garment.

**How it works**:
1. Resize image to 150x150 for speed.
2. Filter out transparent pixels (from rembg).
3. Convert RGB to **Lab color space** (perceptually uniform).
4. Run KMeans clustering (k=3).
5. Score clusters by `proportion * chroma` (colorfulness) to avoid returning gray shadows.
6. Map the winning Lab center to a named color (e.g., "navy", "beige").

**Why Lab space?**: In RGB or HSV, two visually similar colors can have very different numeric values. Lab is designed so that the difference between two Lab values corresponds to perceived visual difference.

---

## 📦 Final Output

The `/process/` endpoint returns:

```json
{
  "success": true,
  "data": {
    "item_type": "t-shirt",
    "gender": "men",
    "primary_color": "navy",
    "primary_color_hex": "#1e3a5f",
    "season": "all-season",
    "classification": { ... },
    "processed_image": "<base64 encoded cutout>"
  }
}
```

---

## 🛠️ Troubleshooting

| Issue | Likely Cause | Solution |
|---|---|---|
| `YOLO import not available` | Not in virtual environment | Run `.\\venv\\Scripts\\Activate` |
| `CLIP classification failed` | CLIP not installed | `pip install git+https://github.com/openai/CLIP.git` |
| Color always returns "gray" | Transparent image issue | Check `rembg` is working properly |
