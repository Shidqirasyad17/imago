from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from PIL import Image
from typing import List, Optional
import io
import json
import base64
import os
from dotenv import load_dotenv


load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
if GOOGLE_API_KEY:
    GOOGLE_API_KEY = GOOGLE_API_KEY.strip()

if not GOOGLE_API_KEY:
    print("❌ ERROR: GOOGLE_API_KEY not found in environment variables.")
    print("Please make sure you have a .env file with GOOGLE_API_KEY defined.")
    # We don't crash here to allow the process to start, but requests will fail
    client = None
else:
    print(f"✅ GOOGLE_API_KEY loaded successfully (starts with {GOOGLE_API_KEY[:4]}...)")
    client = genai.Client(api_key=GOOGLE_API_KEY)

# ── Category-specific prompt instructions ──
CATEGORY_PROMPTS = {
    "fashion": (
        "This is a FASHION product (clothing, accessories, or apparel). "
        "The product MUST be the hero and main focus of the image. Use CLOSE-UP framing that highlights the product: "
        "if it's a shirt or jacket, frame tightly on the torso/chest area showing fabric detail and fit; "
        "if it's a watch or bracelet, zoom in on the wrist so the product is large and clearly visible; "
        "if it's shoes, focus on the feet and lower legs; if it's a bag, focus on the bag being held or worn. "
        "A human body can be partially visible for context, but the person is NOT the subject — the PRODUCT is. "
        "The model's face must NOT be visible (crop it out of frame). "
        "Use professional fashion photography lighting with shallow depth of field to make the product pop. "
        "The product should fill at least 60-70% of the frame."
    ),
    "food": (
        "This is a FOOD & BEVERAGE product. "
        "Place the product in an appetizing food photography setting. "
        "Use complementary food props, fresh ingredients, and warm inviting lighting. "
        "The scene should make the viewer feel hungry or thirsty."
    ),
    "beauty": (
        "This is a BEAUTY / SKINCARE product. "
        "Place the product in an elegant, spa-like setting. "
        "Use soft diffused lighting, marble or pastel surfaces, and subtle botanical accents "
        "like flowers, water droplets, or silk fabric to convey luxury and self-care."
    ),
    "tech": (
        "This is a TECH / ELECTRONIC product. "
        "Place the product in a modern, sleek, futuristic setting. "
        "Use clean lines, dark or gradient backgrounds, subtle LED accent lighting or neon glows, "
        "and a minimalist composition that conveys innovation."
    ),
    "home": (
        "This is a HOME & FURNITURE product. "
        "Place the product in a cozy, aesthetic interior setting. "
        "Use warm natural lighting, complementary home decor props, plants, and textured surfaces "
        "to create an inviting lived-in atmosphere."
    ),
    "general": (
        "First, analyze what type of product is shown in the reference image. "
        "Then, create a professional product photoshoot that is contextually appropriate for this specific product type. "
        "The background, props, and scene must make sense for the product category (e.g. food products should have food-related settings, "
        "beauty products should have elegant/spa settings, tech products should have modern/sleek settings, etc.)."
    ),
}

async def _generate_single_image(images: List[Image.Image], prompt: str):
    """Helper function to call Gemini and process the result."""
    if not client:
        return {
            "status": "error",
            "message": "Backend configuration error: API Key missing."
        }
    
    gemini_contents = [prompt] + images
    
    analysis_response = client.models.generate_content(
        model="gemini-2.5-flash-image", 
        contents=gemini_contents
    )

    generated_image_base64 = None
    generated_text = None
    
    for part in analysis_response.parts:
        if part.text is not None:
            generated_text = part.text
        elif part.inline_data is not None:
            try:
                if hasattr(part.inline_data, 'data'):
                    image_bytes = part.inline_data.data
                    generated_image_base64 = base64.b64encode(image_bytes).decode()
                else:
                    img = part.as_image()
                    if not isinstance(img, Image.Image):
                        if isinstance(img, bytes):
                            generated_image_base64 = base64.b64encode(img).decode()
                        else:
                            img = Image.open(io.BytesIO(img))
                            buffered = io.BytesIO()
                            img.save(buffered, "PNG")
                            generated_image_base64 = base64.b64encode(buffered.getvalue()).decode()
                    else:
                        if img.mode in ('RGBA', 'LA', 'P'):
                            img = img.convert('RGB')
                        buffered = io.BytesIO()
                        img.save(buffered, "PNG")
                        generated_image_base64 = base64.b64encode(buffered.getvalue()).decode()
            except Exception as e:
                print(f"❌ Image conversion error: {e}")
                try:
                    raw_data = bytes(part.inline_data)
                    generated_image_base64 = base64.b64encode(raw_data).decode()
                except:
                    pass

    return {
        "text": generated_text,
        "generated_image": generated_image_base64
    }

@app.post("/generate/")
async def generate_image(
    files: List[UploadFile] = File(...),
    mode: int = Form(2), # Default to mode 2 (Scene)
    style_prompt: Optional[str] = Form(None),
    category: Optional[str] = Form("general")
):
    try:
        pil_images = []
        for file in files:
            contents = await file.read()
            pil_images.append(Image.open(io.BytesIO(contents)))

        results = []

        style_suffix = f" {style_prompt}" if style_prompt else ""

        # Look up category-specific prompt (fall back to general)
        base_instruction = CATEGORY_PROMPTS.get(category, CATEGORY_PROMPTS["general"])

        if mode == 1:
            # Mode 1: Individual generation for each product
            for img in pil_images:
                prompt = f"{base_instruction} Create a creative product photoshoot based on the reference image{style_suffix}."
                res = await _generate_single_image([img], prompt)
                if res["generated_image"]:
                    results.append(res)
        else:
            # Mode 2: Multi-product composition
            prompt = f"{base_instruction} Combine these products into one realistic creative product photoshoot based on the reference images{style_suffix}."
            res = await _generate_single_image(pil_images, prompt)
            if res["generated_image"]:
                results.append(res)

        if not results:
            return {
                "status": "error", 
                "message": "No images were generated"
            }

        return {"status": "success", "data": results}

    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {"status": "error", "message": str(e)}