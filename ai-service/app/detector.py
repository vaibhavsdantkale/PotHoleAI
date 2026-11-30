import base64
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

import cv2
import numpy as np


class PotholeDetector:
    """Real YOLOv8 + OpenCV pothole detector and severity estimator."""

    def __init__(
        self,
        model_path: str,
        conf_threshold: float = 0.25,
        iou_threshold: float = 0.45,
    ) -> None:
        self.model_path = Path(model_path)
        self.conf_threshold = conf_threshold
        self.iou_threshold = iou_threshold
        self.model = None
        self.load_error: Optional[str] = None
        self._load_model()

    def _load_model(self) -> None:
        if not self.model_path.exists():
            self.load_error = (
                f"YOLO weights not found at '{self.model_path}'. "
                "Place your pothole_yolov8.pt file in ai-service/models/ and restart."
            )
            return

        try:
            from ultralytics import YOLO

            self.model = YOLO(str(self.model_path))
            self.load_error = None
        except Exception as exc:
            self.model = None
            self.load_error = f"Failed to load YOLO model: {exc}"

    @property
    def is_loaded(self) -> bool:
        return self.model is not None

    def _estimate_severity(
        self, detections: List[Dict[str, Any]], img_width: int, img_height: int
    ) -> str:
        """
        Estimate road damage severity from real YOLO bounding box geometry and count.
        - HIGH: >= 3 potholes, or any single pothole covers >= 8% of frame, or total area >= 12%
        - MEDIUM: 2 potholes, or any single pothole covers >= 2.5% of frame, or total area >= 4%
        - LOW: smaller/isolated damage
        """
        if not detections:
            return "LOW"

        frame_area = max(img_width * img_height, 1)
        box_ratios = []
        for det in detections:
            x1, y1, x2, y2 = det["bbox"]
            area = max(0.0, (x2 - x1) * (y2 - y1))
            box_ratios.append(area / frame_area)

        max_ratio = max(box_ratios)
        total_ratio = sum(box_ratios)
        count = len(detections)

        if count >= 3 or max_ratio >= 0.08 or total_ratio >= 0.12:
            return "HIGH"
        if count >= 2 or max_ratio >= 0.025 or total_ratio >= 0.04:
            return "MEDIUM"
        return "LOW"

    def detect(self, image_bytes: bytes) -> Dict[str, Any]:
        if not self.is_loaded:
            return {
                "model_loaded": False,
                "pothole_count": 0,
                "max_confidence": None,
                "estimated_severity": None,
                "detections": [],
                "processed_image_base64": None,
                "message": self.load_error,
            }

        np_arr = np.frombuffer(image_bytes, np.uint8)
        image = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if image is None:
            raise ValueError("Unable to decode uploaded image")

        height, width = image.shape[:2]

        results = self.model.predict(
            source=image,
            conf=self.conf_threshold,
            iou=self.iou_threshold,
            verbose=False,
        )

        detections: List[Dict[str, Any]] = []
        annotated = image.copy()

        if results and len(results) > 0:
            boxes = results[0].boxes
            if boxes is not None:
                for box in boxes:
                    x1, y1, x2, y2 = [float(v) for v in box.xyxy[0].tolist()]
                    conf = float(box.conf[0].item())
                    cls_id = int(box.cls[0].item())
                    label = (
                        results[0].names.get(cls_id, "pothole")
                        if hasattr(results[0], "names") and results[0].names
                        else "pothole"
                    )

                    detections.append(
                        {
                            "label": label,
                            "confidence": round(conf, 4),
                            "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                        }
                    )

                    # Draw bounding box (Civic Orange BGR: 22, 115, 249)
                    pt1 = (int(x1), int(y1))
                    pt2 = (int(x2), int(y2))
                    cv2.rectangle(annotated, pt1, pt2, (22, 115, 249), 3)

                    caption = f"{label} {conf * 100:.0f}%"
                    (tw, th), _ = cv2.getTextSize(
                        caption, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2
                    )
                    label_y = max(int(y1) - 8, th + 6)
                    cv2.rectangle(
                        annotated,
                        (int(x1), label_y - th - 6),
                        (int(x1) + tw + 10, label_y + 4),
                        (66, 35, 15),  # Navy Blue BGR
                        -1,
                    )
                    cv2.putText(
                        annotated,
                        caption,
                        (int(x1) + 5, label_y - 2),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.6,
                        (255, 255, 255),
                        2,
                        cv2.LINE_AA,
                    )

        pothole_count = len(detections)
        max_conf = max((d["confidence"] for d in detections), default=None)
        estimated_severity = self._estimate_severity(detections, width, height)

        success, encoded = cv2.imencode(
            ".jpg", annotated, [int(cv2.IMWRITE_JPEG_QUALITY), 90]
        )
        processed_b64 = (
            base64.b64encode(encoded.tobytes()).decode("utf-8") if success else None
        )

        return {
            "model_loaded": True,
            "pothole_count": pothole_count,
            "max_confidence": max_conf,
            "estimated_severity": estimated_severity,
            "detections": detections,
            "processed_image_base64": processed_b64,
            "message": "Detection completed successfully",
        }
