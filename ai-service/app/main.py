import os
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.detector import PotholeDetector

load_dotenv()

MODEL_PATH = os.getenv("YOLO_MODEL_PATH", "./models/pothole_yolov8.pt")
CONF_THRESHOLD = float(os.getenv("YOLO_CONF_THRESHOLD", "0.25"))
IOU_THRESHOLD = float(os.getenv("YOLO_IOU_THRESHOLD", "0.45"))
CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:8080,http://localhost:5173").split(",")
    if origin.strip()
]

app = FastAPI(
    title="PotholeAI Vision Service",
    description="YOLOv8 + OpenCV Road Pothole Detection API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

detector = PotholeDetector(
    model_path=MODEL_PATH,
    conf_threshold=CONF_THRESHOLD,
    iou_threshold=IOU_THRESHOLD,
)


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "model_loaded": detector.is_loaded,
        "model_path": str(detector.model_path),
        "message": "Ready" if detector.is_loaded else detector.load_error,
    }


@app.post("/detect")
async def detect_potholes(file: UploadFile = File(...)):
    if not file.content_type or file.content_type.lower() not in {
        "image/jpeg",
        "image/jpg",
        "image/png",
    }:
        raise HTTPException(
            status_code=400, detail="Only JPG, JPEG, and PNG images are supported"
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    try:
        return detector.detect(image_bytes)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Detection error: {exc}") from exc
