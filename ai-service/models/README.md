# YOLO Pothole Model Weights Configuration

Large `.pt` model weight files are excluded from Git via `.gitignore`.

## Setup Instructions

1. Obtain a pre-trained YOLOv8 pothole detection model (for example, a YOLOv8n/YOLOv8s model trained on a pothole dataset such as Roboflow Pothole Detection or RDD2022).
2. Place the `.pt` weights file inside this directory as:
   `ai-service/models/pothole_yolov8.pt`
3. Or set a custom path in `ai-service/.env`:
   ```env
   YOLO_MODEL_PATH=./models/pothole_yolov8.pt
   YOLO_CONF_THRESHOLD=0.25
   YOLO_IOU_THRESHOLD=0.45
   ```
4. Restart the FastAPI service. Check `GET http://localhost:8000/health` to confirm `"model_loaded": true`.

> **Note:** If no weights file is present, the AI service starts cleanly and reports `"model_loaded": false` so citizens can still submit complaints with manual severity selection.
