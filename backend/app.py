import base64
import time
from pathlib import Path

import cv2
import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

MODEL_PATH = Path(__file__).parent / "models" / "best.pt"

app = FastAPI(title="Solar Panel Segmentation API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model: YOLO | None = None


@app.on_event("startup")
def load_model():
    global model
    if not MODEL_PATH.exists():
        print(f"WARNING: model weights not found at {MODEL_PATH}")
        print("Place your trained best.pt there (see README) before using /api/predict.")
        return
    model = YOLO(str(MODEL_PATH))
    print("Model loaded:", MODEL_PATH)


@app.get("/api/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/api/predict")
async def predict(file: UploadFile = File(...), conf: float = 0.25):
    if model is None:
        raise HTTPException(
            503,
            "Model weights not loaded. Place best.pt in backend/models/ and restart the server.",
        )
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "Uploaded file must be an image.")

    raw = await file.read()
    arr = np.frombuffer(raw, dtype=np.uint8)
    image = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if image is None:
        raise HTTPException(400, "Could not decode image.")

    h, w = image.shape[:2]
    start = time.time()
    results = model.predict(source=image, conf=conf, retina_masks=True, verbose=False)
    elapsed_ms = (time.time() - start) * 1000

    r = results[0]
    detections = []
    output = image.copy()

    if r.masks is not None:
        for poly, box in zip(r.masks.xy, r.boxes):
            pts = poly.astype(np.int32).reshape(-1, 1, 2)
            cv2.polylines(output, [pts], isClosed=True, color=(0, 0, 255), thickness=2)
            area_px = float(cv2.contourArea(pts))
            detections.append(
                {
                    "confidence": round(float(box.conf[0]), 3),
                    "area_px": round(area_px, 1),
                    "area_pct": round(area_px / (w * h) * 100, 2),
                    "polygon": poly.astype(float).tolist(),
                }
            )

    ok, buf = cv2.imencode(".png", output)
    if not ok:
        raise HTTPException(500, "Failed to encode annotated image.")
    annotated_b64 = base64.b64encode(buf).decode("utf-8")

    total_coverage = round(sum(d["area_pct"] for d in detections), 2)
    avg_conf = (
        round(sum(d["confidence"] for d in detections) / len(detections), 3)
        if detections
        else 0.0
    )

    return {
        "num_panels": len(detections),
        "avg_confidence": avg_conf,
        "total_coverage_pct": total_coverage,
        "inference_time_ms": round(elapsed_ms, 1),
        "image_width": w,
        "image_height": h,
        "detections": detections,
        "annotated_image": f"data:image/png;base64,{annotated_b64}",
    }
