import sys
import os

def check_imports():
    print("--- Checking Imports ---")
    try:
        import torch
        print(f"✅ torch: {torch.__version__} (Device: {'cuda' if torch.cuda.is_available() else 'cpu'})")
    except ImportError as e:
        print(f"❌ torch: FAILED ({e})")

    try:
        import clip
        if hasattr(clip, 'load'):
            print("✅ clip: Found (Correct OpenAI version)")
        else:
            print("❌ clip: Found but WRONG VERSION (Missing .load()). Please uninstall 'clip' and install 'git+https://github.com/openai/CLIP.git'")
    except ImportError as e:
        print(f"❌ clip: FAILED ({e})")

    try:
        from ultralytics import YOLO
        print("✅ ultralytics: Found")
    except ImportError as e:
        print(f"❌ ultralytics: FAILED ({e})")

    try:
        import rembg
        print("✅ rembg: Found")
    except ImportError as e:
        print(f"❌ rembg: FAILED ({e})")

    try:
        import sklearn
        print(f"✅ scikit-learn: {sklearn.__version__}")
    except ImportError as e:
        print(f"❌ scikit-learn: FAILED ({e})")

    try:
        import skimage
        print(f"✅ scikit-image: {skimage.__version__}")
    except ImportError as e:
        print(f"❌ scikit-image: FAILED ({e})")

    try:
        import webcolors
        print("✅ webcolors: Found")
    except ImportError as e:
        print(f"❌ webcolors: FAILED ({e})")

    try:
        import google.generativeai as genai
        print("✅ google-generativeai: Found")
    except ImportError as e:
        print(f"❌ google-generativeai: FAILED ({e})")

def check_env():
    print("\n--- Checking Env Variables ---")
    
    # Load env manually to check presence
    from dotenv import load_dotenv
    load_dotenv()
    
    key = os.getenv("GEMINI_API_KEY")
    if key and not key.startswith("PLACEHOLDER"):
        print("✅ GEMINI_API_KEY: Configured")
    else:
        print("❌ GEMINI_API_KEY: Missing or is PLACEHOLDER")

def check_files():
    print("\n--- Checking Essential Files ---")
    files = [
        "models/yolov8n.pt", 
        "logic/final.py", 
        "logic/stylist.py",
        "color_detection/color.py",
        "api.py",
        ".env"
    ]
    for f in files:
        if os.path.exists(f):
            print(f"✅ {f}: Exists")
        else:
            print(f"❌ {f}: MISSING")

if __name__ == "__main__":
    check_imports()
    check_env()
    check_files()
