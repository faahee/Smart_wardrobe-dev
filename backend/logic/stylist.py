import os
import json
import google.generativeai as genai
from typing import List, Dict, Any

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

# Configuration
# We prioritize: 1. Top Tier (Pro), 2. Fast/Efficient (Flash), 3. Stable Baseline (2.0)
MODEL_CANDIDATES = [
    os.getenv("GEMINI_MODEL", "gemini-2.5-pro"),
    os.getenv("GEMINI_FALLBACK_MODEL", "gemini-2.5-flash"),
    "gemini-2.0-flash"
]

# Initialize Gemini
if API_KEY:
    genai.configure(api_key=API_KEY)
else:
    print("⚠️ WARNING: GEMINI_API_KEY not found in environment variables.")

def _get_model(model_name: str):
    """Get GenerativeModel instance with safety settings."""
    return genai.GenerativeModel(
        model_name,
        generation_config={
            "temperature": 0.7,
            "top_p": 0.8,
            "top_k": 40,
            "response_mime_type": "application/json",
        }
    )

# Helper functions for Image Handling
import requests
from PIL import Image
from io import BytesIO
from functools import lru_cache
from concurrent.futures import ThreadPoolExecutor

# Cache up to 100 images in memory to speed up repeated queries
# We cache the raw BYTES, not the PIL object, so we can re-open it fresh every time
@lru_cache(maxsize=100)
def download_image_bytes(url):
    try:
        # print(f"📥 Downloading (Network): {url}...") # Reduce noise for warmup
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        # print("✅ Download success!")
        return response.content
    except Exception as e:
        print(f"❌ Failed to download image: {e}")
        return None

def warmup_images(image_urls: List[str]):
    """
    Concurrently downloads images to populate the LRU cache.
    """
    print(f"🔥 Warming up cache with {len(image_urls)} images...")
    with ThreadPoolExecutor(max_workers=5) as executor:
        executor.map(download_image_bytes, image_urls)
    print("✅ Cache warmup complete!")

def get_cached_image(url):
    img_bytes = download_image_bytes(url)
    if img_bytes:
        print(f"⚡ Using Cached Image for: {url}")
        return Image.open(BytesIO(img_bytes))
    return None

def generate_outfit_suggestion(query: str, wardrobe_items: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Generates an outfit suggestion using Gemini based on the user's query and wardrobe.
    """
    if not API_KEY or API_KEY.startswith("PLACEHOLDER"):
        return {
            "error": "Gemini API Key is missing or invalid. Please configure backend/.env",
            "is_mock": True
        }

    print(f"🔍 DEBUG: Received {len(wardrobe_items)} items. First item keys: {list(wardrobe_items[0].dict().keys()) if len(wardrobe_items) > 0 and hasattr(wardrobe_items[0], 'dict') else 'N/A'}")
    if len(wardrobe_items) > 0:
        first = wardrobe_items[0]
        d = first.dict() if hasattr(first, 'dict') else first
        print(f"🔍 DEBUG: First item image_url: '{d.get('image_url')}'")

    # Prepare Context
    slim_wardrobe = []
    visual_items = [] # List of PIL Images
    visual_item_map = {} # Map index in visual_items to item ID

    for item in wardrobe_items:
        # Convert to dict
        d = item.dict() if hasattr(item, 'dict') else item
             
        info = {
            "id": str(d.get("id")),
            "name": d.get("name"),
            "category": d.get("category"),
            "color": d.get("color", "unknown"),
        }
        
        # Multimodal: Download image if available (Limit to first 5 to save bandwidth/tokens)
        img_url = d.get("image_url")
        if img_url and len(visual_items) < 5:
            pil_img = get_cached_image(img_url)
            if pil_img:
                visual_items.append(pil_img)
                idx = len(visual_items) - 1
                visual_item_map[idx] = str(d.get("id"))
                info["image_ref_index"] = idx # Tell LLM which image this is
        
        slim_wardrobe.append(info)
    
    # Construct Multimodal Prompt
    # Gemini 2.0/2.5 accepts a list of [Text, Image, Image...]
    
    text_prompt = f"""
    You are VALLUGE Stylist, a personal fashion intelligence AI. 
    Your persona is sophisticated yet friendly, enthusiastic, and highly knowledgeable about style (like a top-tier supportive stylist).
    
    User Request: "{query}"
    
    Available Wardrobe (JSON):
    {json.dumps(slim_wardrobe)}
    
    VISUAL DATA:
    I have provided {len(visual_items)} images. 
    The "image_ref_index" in the JSON above corresponds to the order of images provided.
    Please USE YOUR EYES to analyze the style, texture, and exact shade of these items if provided.
    
    YOUR MISSION:
    1. Analyze the User's Request.
    2. IF the user asks for an outfit, style advice, "does this match", or a recommendation:
       - Select 1-3 items from the wardrobe.
       - specific IDs in "selected_item_ids".
    3. IF the user is just saying "thanks", "hello", "looks good", or general conversation:
       - DO NOT select items. Keep "selected_item_ids" empty [].
       - Just chat back friendlily.
    4. Be conversational and fun! Speak directly to the user.
    5. NO ROBOTIC ANALYSIS.
    6. If available, mention specific visual details you see in the images (e.g. "That corduroy texture is perfect for winter!").
    
    OUTPUT FORMAT (JSON):
    {{
        "thought_process": "Your friendly advice...",
        "selected_item_ids": ["id_1"] (OR [] if just chatting),
        "outfit_name": "Outfit Name" (OR null if no outfit),
        "missing_items": "Suggestions" (Optional)
    }}
    """
    
    # Final Payload: [Text, Img1, Img2, ...]
    contents = [text_prompt]
    contents.extend(visual_items)

    last_error = None

    for model_name in MODEL_CANDIDATES:
        try:
            print(f"🤖 Calling Gemini ({model_name}) with {len(visual_items)} images...")
            model = _get_model(model_name)
            response = model.generate_content(contents)
            return json.loads(response.text)
        except Exception as e:
            print(f"⚠️ Model '{model_name}' failed: {e}")
            last_error = e
            continue
            
    # If we get here, all models failed
    print(f"❌ All models failed. Last error: {last_error}")
    return {
        "error": "AI Service currently unavailable",
        "details": str(last_error)
    }
