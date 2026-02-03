# API Reference

This document describes the FastAPI endpoints provided by the backend.

**Base URL**: `https://tamizh019-valluge-backend.hf.space` (Production) or `http://localhost:8000` (Local)

---

## Health Check

### `GET /`

Returns the server status.

**Response**:
```json
{
  "status": "online",
  "message": "Wardrobe ML API is running"
}
```

### `GET /health`

Returns detailed health status.

**Response**:
```json
{
  "status": "healthy",
  "detector_loaded": true,
  "clip_loaded": true
}
```

---

## Image Processing

### `POST /process/`

Upload a clothing image for AI auto-tagging and background removal.

**Request**:
- `Content-Type`: `multipart/form-data`
- `file`: The image file (JPEG, PNG, WebP).

**Response**:
```json
{
  "success": true,
  "data": {
    "item_type": "t-shirt",
    "gender": "men",
    "primary_color": "navy",
    "primary_color_hex": "#1e3a5f",
    "secondary_color": "white",
    "secondary_color_hex": "#ffffff",
    "season": "all-season",
    "classification": {
      "type": "t-shirt",
      "style": "casual wear",
      "material": "cotton",
      "fit": "regular fit",
      "gender": "men's clothing"
    },
    "processed_image": "<base64 encoded PNG with transparent background>"
  }
}
```

**Error Response**:
```json
{
  "detail": "Error message"
}
```

---

## AI Stylist

### `POST /stylist/chat`

Get outfit suggestions from the Gemini AI based on your wardrobe.

**Request**:
```json
{
  "query": "What should I wear to a casual dinner?",
  "wardrobe_items": [
    {
      "id": "item-uuid-1",
      "name": "Blue Oxford Shirt",
      "category": "tops",
      "color": "blue",
      "brand": "Uniqlo",
      "season": "all-season",
      "image_url": "https://..."
    },
    {
      "id": "item-uuid-2",
      "name": "Dark Jeans",
      "category": "bottoms",
      "color": "navy",
      "image_url": "https://..."
    }
  ]
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "message": "Here's a great casual dinner look!",
    "suggestions": [
      {
        "outfit_name": "Smart Casual Evening",
        "items": ["item-uuid-1", "item-uuid-2"],
        "reasoning": "The Oxford shirt provides a polished look..."
      }
    ]
  }
}
```

### `POST /stylist/warmup`

Pre-download and cache images for faster stylist responses.

**Request**:
```json
{
  "image_urls": [
    "https://supabase.storage.com/image1.jpg",
    "https://supabase.storage.com/image2.jpg"
  ]
}
```

**Response**:
```json
{
  "status": "Warmup started",
  "count": 2
}
```

---

## Error Codes

| Status | Meaning |
|---|---|
| `200` | Success |
| `400` | Bad request (invalid input) |
| `500` | Internal server error (check logs) |
| `503` | Service unavailable (models not loaded) |
