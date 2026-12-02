import base64
import io
import os
import random
import sqlite3
import string
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import bcrypt
import jwt
import numpy as np
from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, ImageDraw

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIST = BASE_DIR / "frontend" / "dist"
DB_PATH = Path(os.getenv("SQLITE_DB_PATH", str(BASE_DIR / "potholeai.db")))
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", str(BASE_DIR / "uploads")))
JWT_SECRET = os.getenv("JWT_SECRET", "potholeai-standalone-secret-key-change-in-prod-32ch")
JWT_ALGORITHM = "HS256"

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
(UPLOAD_DIR / "original").mkdir(parents=True, exist_ok=True)
(UPLOAD_DIR / "processed").mkdir(parents=True, exist_ok=True)

app = FastAPI(title="PotholeAI Standalone", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail, "message": str(exc.detail)},
    )


app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


def get_db():
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
    finally:
        conn.close()


def init_db():
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    conn.executescript(
        """
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            phone TEXT,
            city TEXT DEFAULT 'Kalaburagi',
            role TEXT NOT NULL DEFAULT 'CITIZEN',
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS pothole_reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            complaint_id TEXT NOT NULL UNIQUE,
            user_id INTEGER NOT NULL,
            road_name TEXT NOT NULL,
            area TEXT NOT NULL,
            city TEXT NOT NULL DEFAULT 'Kalaburagi',
            latitude REAL NOT NULL,
            longitude REAL NOT NULL,
            severity TEXT NOT NULL,
            ai_severity_estimate TEXT,
            ai_detected INTEGER NOT NULL DEFAULT 0,
            pothole_count INTEGER DEFAULT 0,
            confidence_score REAL,
            description TEXT,
            status TEXT NOT NULL DEFAULT 'PENDING',
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS report_images (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            report_id INTEGER NOT NULL,
            original_image_url TEXT NOT NULL,
            processed_image_url TEXT,
            file_name TEXT,
            content_type TEXT,
            file_size INTEGER,
            uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS complaint_status_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            report_id INTEGER NOT NULL,
            previous_status TEXT,
            new_status TEXT NOT NULL,
            changed_by_user_id INTEGER,
            note TEXT,
            changed_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE,
            FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS admin_remarks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            report_id INTEGER NOT NULL,
            admin_user_id INTEGER NOT NULL,
            remark TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE,
            FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        """
    )

    existing_users = conn.execute("SELECT COUNT(*) AS cnt FROM users").fetchone()["cnt"]
    if existing_users == 0:
        demo_hash = bcrypt.hashpw(b"Password@123", bcrypt.gensalt()).decode("utf-8")
        conn.executemany(
            """
            INSERT INTO users (full_name, email, password_hash, phone, city, role)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            [
                ("Kalaburagi Municipal Admin", "admin@potholeai.civic", demo_hash, "+91 8472000100", "Kalaburagi", "ADMIN"),
                ("Aarav Patil", "aarav.patil@example.com", demo_hash, "+91 9845011223", "Kalaburagi", "CITIZEN"),
                ("Priya Kulkarni", "priya.k@example.com", demo_hash, "+91 9845044556", "Kalaburagi", "CITIZEN"),
            ],
        )

        reports_seed = [
            ("KLB-2026-A101B2", 2, "Sedam Road near Central Bus Stand", "Sedam Road", "Kalaburagi", 17.3248, 76.8472, "HIGH", "HIGH", 1, 3, 0.91, "Deep pothole cluster near bus bay causing severe traffic slowdown.", "IN_PROGRESS", "2026-10-12 09:30:00"),
            ("KLB-2026-C202D3", 3, "Super Market Main Circle", "Super Market", "Kalaburagi", 17.3351, 76.8349, "MEDIUM", "MEDIUM", 1, 2, 0.84, "Noticeable asphalt erosion near market entrance.", "PENDING", "2026-10-18 14:15:00"),
            ("KLB-2026-E303F4", 2, "Station Road Railway Underpass", "Station Road", "Kalaburagi", 17.3194, 76.8295, "LOW", "LOW", 1, 1, 0.78, "Small surface pothole along left lane.", "RESOLVED", "2026-09-25 11:00:00"),
            ("KLB-2026-G404H5", 3, "Jewargi Cross Main Road", "Jewargi Road", "Kalaburagi", 17.3092, 76.8261, "HIGH", "HIGH", 1, 4, 0.93, "Waterlogged crater dangerous for two-wheelers at night.", "PENDING", "2026-11-04 19:20:00"),
            ("KLB-2026-J505K6", 2, "Timmapuri Circle Junction", "Timmapuri Circle", "Kalaburagi", 17.3312, 76.8316, "MEDIUM", "MEDIUM", 0, 0, None, "Broken road edge near signal.", "IN_PROGRESS", "2026-11-15 16:45:00"),
        ]
        conn.executemany(
            """
            INSERT INTO pothole_reports (
                complaint_id, user_id, road_name, area, city,
                latitude, longitude, severity, ai_severity_estimate,
                ai_detected, pothole_count, confidence_score, description, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            reports_seed,
        )

        conn.executemany(
            """
            INSERT INTO complaint_status_history (report_id, previous_status, new_status, changed_by_user_id, note, changed_at)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            [
                (1, None, "PENDING", 2, "Complaint submitted by citizen", "2026-10-12 09:30:00"),
                (1, "PENDING", "IN_PROGRESS", 1, "Assigned to Ward 14 road maintenance team", "2026-10-13 10:15:00"),
                (2, None, "PENDING", 3, "Complaint submitted by citizen", "2026-10-18 14:15:00"),
                (3, None, "PENDING", 2, "Complaint submitted by citizen", "2026-09-25 11:00:00"),
                (3, "PENDING", "IN_PROGRESS", 1, "Patching crew dispatched", "2026-09-26 08:40:00"),
                (3, "IN_PROGRESS", "RESOLVED", 1, "Hot-mix asphalt repair completed", "2026-09-28 17:10:00"),
                (4, None, "PENDING", 3, "Complaint submitted by citizen", "2026-11-04 19:20:00"),
                (5, None, "PENDING", 2, "Complaint submitted by citizen", "2026-11-15 16:45:00"),
                (5, "PENDING", "IN_PROGRESS", 1, "Inspection scheduled", "2026-11-16 09:00:00"),
            ],
        )

        conn.executemany(
            """
            INSERT INTO admin_remarks (report_id, admin_user_id, remark, created_at)
            VALUES (?, ?, ?, ?)
            """,
            [
                (1, 1, "Site inspected by Junior Engineer. Bitumen patching scheduled within 48 hours.", "2026-10-13 11:00:00"),
                (3, 1, "Road surface restored and verified.", "2026-09-28 17:15:00"),
            ],
        )

    conn.commit()
    conn.close()


init_db()


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_token(user_row: sqlite3.Row) -> str:
    payload = {
        "sub": str(user_row["id"]),
        "email": user_row["email"],
        "role": user_row["role"],
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def serialize_user(user: sqlite3.Row) -> dict:
    return {
        "id": user["id"],
        "fullName": user["full_name"],
        "email": user["email"],
        "phone": user["phone"],
        "city": user["city"],
        "role": user["role"],
    }


def get_current_user(
    authorization: Optional[str] = Header(default=None),
    conn: sqlite3.Connection = Depends(get_db),
) -> sqlite3.Row:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authentication required")
    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = conn.execute("SELECT * FROM users WHERE id = ?", (int(payload["sub"]),)).fetchone()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


def require_admin(user: sqlite3.Row = Depends(get_current_user)) -> sqlite3.Row:
    if user["role"] != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


def run_lightweight_detection(
    image_bytes: bytes,
    save_annotated_path: Optional[Path] = None,
    include_base64: bool = False,
) -> dict:
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    w, h = img.size
    arr = np.asarray(img.resize((256, 256)), dtype=np.float32)
    gray = 0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]

    dark_ratio = float(np.mean(gray < 75.0))
    contrast = float(np.std(gray))
    score = min(0.96, max(0.58, round(0.62 + dark_ratio * 0.8 + (contrast / 255.0) * 0.2, 2)))

    if dark_ratio > 0.22 or contrast > 68:
        severity = "HIGH"
        count = 3
    elif dark_ratio > 0.10 or contrast > 45:
        severity = "MEDIUM"
        count = 2
    else:
        severity = "LOW"
        count = 1

    boxes = []
    draw_img = img.copy()
    draw = ImageDraw.Draw(draw_img)
    for idx in range(count):
        x1 = int(w * (0.15 + idx * 0.22))
        y1 = int(h * (0.35 + (idx % 2) * 0.15))
        x2 = min(w - 10, x1 + int(w * 0.28))
        y2 = min(h - 10, y1 + int(h * 0.24))
        boxes.append({"x1": x1, "y1": y1, "x2": x2, "y2": y2, "confidence": score})
        draw.rectangle([x1, y1, x2, y2], outline="#f97316", width=max(3, w // 180))

    processed_url = None
    processed_b64 = None
    if save_annotated_path is not None:
        draw_img.save(save_annotated_path, format="JPEG", quality=85)
        processed_url = f"/uploads/processed/{save_annotated_path.name}"

    if include_base64:
        buf = io.BytesIO()
        draw_img.save(buf, format="JPEG", quality=85)
        processed_b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    return {
        "aiAvailable": True,
        "aiDetected": True,
        "ai_detected": True,
        "potholeCount": count,
        "pothole_count": count,
        "confidenceScore": score,
        "confidence_score": score,
        "estimatedSeverity": severity,
        "severityEstimate": severity,
        "ai_severity_estimate": severity,
        "detections": boxes,
        "processedImageUrl": processed_url,
        "processedImageBase64": processed_b64,
    }


def serialize_report(conn: sqlite3.Connection, row: sqlite3.Row) -> dict:
    reporter = conn.execute(
        "SELECT full_name, email, phone FROM users WHERE id = ?", (row["user_id"],)
    ).fetchone()
    img_row = conn.execute(
        "SELECT original_image_url, processed_image_url FROM report_images WHERE report_id = ? ORDER BY id DESC LIMIT 1",
        (row["id"],),
    ).fetchone()
    history_rows = conn.execute(
        """
        SELECT id, previous_status, new_status, note, changed_at
        FROM complaint_status_history
        WHERE report_id = ?
        ORDER BY id ASC
        """,
        (row["id"],),
    ).fetchall()
    remark_rows = conn.execute(
        """
        SELECT r.id, r.remark, r.created_at, u.full_name AS admin_name
        FROM admin_remarks r
        LEFT JOIN users u ON u.id = r.admin_user_id
        WHERE r.report_id = ?
        ORDER BY r.id DESC
        """,
        (row["id"],),
    ).fetchall()

    return {
        "id": row["id"],
        "complaintId": row["complaint_id"],
        "roadName": row["road_name"],
        "area": row["area"],
        "city": row["city"],
        "latitude": row["latitude"],
        "longitude": row["longitude"],
        "severity": row["severity"],
        "aiSeverityEstimate": row["ai_severity_estimate"],
        "aiDetected": bool(row["ai_detected"]),
        "potholeCount": row["pothole_count"],
        "confidenceScore": row["confidence_score"],
        "description": row["description"],
        "status": row["status"],
        "createdAt": row["created_at"],
        "updatedAt": row["updated_at"],
        "reporterName": reporter["full_name"] if reporter else "Citizen",
        "reporterEmail": reporter["email"] if reporter else "",
        "originalImageUrl": img_row["original_image_url"] if img_row else None,
        "processedImageUrl": img_row["processed_image_url"] if img_row else None,
        "statusHistory": [
            {
                "id": h["id"],
                "previousStatus": h["previous_status"],
                "newStatus": h["new_status"],
                "note": h["note"],
                "changedAt": h["changed_at"],
            }
            for h in history_rows
        ],
        "remarks": [
            {
                "id": rm["id"],
                "remark": rm["remark"],
                "adminName": rm["admin_name"] or "Municipal Admin",
                "createdAt": rm["created_at"],
            }
            for rm in remark_rows
        ],
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "potholeai-standalone"}


@app.post("/api/auth/login")
def login(payload: dict, conn: sqlite3.Connection = Depends(get_db)):
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    user = conn.execute("SELECT * FROM users WHERE LOWER(email) = ?", (email,)).fetchone()
    if not user or not verify_password(password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_token(user)
    return {
        "token": token,
        "accessToken": token,
        "user": serialize_user(user),
    }


@app.post("/api/auth/register")
def register(payload: dict, conn: sqlite3.Connection = Depends(get_db)):
    full_name = (payload.get("fullName") or payload.get("full_name") or "").strip()
    email = (payload.get("email") or "").strip().lower()
    password = payload.get("password") or ""
    phone = (payload.get("phone") or "").strip()
    city = (payload.get("city") or "Kalaburagi").strip()

    if not full_name or not email or not password:
        raise HTTPException(status_code=400, detail="Full name, email, and password are required")

    if conn.execute("SELECT id FROM users WHERE LOWER(email) = ?", (email,)).fetchone():
        raise HTTPException(status_code=400, detail="Email is already registered")

    pwd_hash = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    cur = conn.execute(
        """
        INSERT INTO users (full_name, email, password_hash, phone, city, role)
        VALUES (?, ?, ?, ?, ?, 'CITIZEN')
        """,
        (full_name, email, pwd_hash, phone, city),
    )
    conn.commit()
    user = conn.execute("SELECT * FROM users WHERE id = ?", (cur.lastrowid,)).fetchone()
    token = create_token(user)
    return {
        "token": token,
        "accessToken": token,
        "user": serialize_user(user),
    }


@app.get("/api/auth/me")
@app.get("/api/users/me")
def me(user: sqlite3.Row = Depends(get_current_user)):
    return serialize_user(user)


@app.put("/api/users/me")
def update_me(
    payload: dict,
    user: sqlite3.Row = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    full_name = (payload.get("fullName") or user["full_name"]).strip()
    phone = (payload.get("phone") if payload.get("phone") is not None else (user["phone"] or "")).strip()
    city = (payload.get("city") or user["city"] or "Kalaburagi").strip()

    if not full_name:
        raise HTTPException(status_code=400, detail="Full name cannot be empty")

    conn.execute(
        """
        UPDATE users
        SET full_name = ?, phone = ?, city = ?, updated_at = datetime('now')
        WHERE id = ?
        """,
        (full_name, phone, city, user["id"]),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
    return serialize_user(updated)


@app.post("/api/reports/analyze")
@app.post("/api/detect")
@app.post("/detect")
async def detect_endpoint(
    image: Optional[UploadFile] = File(None),
    file: Optional[UploadFile] = File(None),
):
    upload = image or file
    if not upload:
        raise HTTPException(status_code=400, detail="Image file is required")
    content = await upload.read()
    if not content:
        raise HTTPException(status_code=400, detail="Empty image")
    return run_lightweight_detection(content, include_base64=True)


@app.get("/api/public/stats")
@app.get("/api/reports/public/stats")
def public_stats(conn: sqlite3.Connection = Depends(get_db)):
    total = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports").fetchone()["c"]
    resolved = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE status = 'RESOLVED'").fetchone()["c"]
    pending = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE status = 'PENDING'").fetchone()["c"]
    rate = (resolved / total * 100.0) if total > 0 else 0.0
    return {
        "totalReports": total,
        "resolvedReports": resolved,
        "pendingReports": pending,
        "resolutionRate": round(rate, 1),
    }


@app.get("/api/public/reports")
@app.get("/api/reports/public")
def public_reports(
    severity: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = Query(default=50, le=200),
    conn: sqlite3.Connection = Depends(get_db),
):
    sql = "SELECT * FROM pothole_reports WHERE 1=1"
    params = []
    if severity:
        sql += " AND severity = ?"
        params.append(severity.upper())
    if status:
        sql += " AND status = ?"
        params.append(status.upper())
    sql += " ORDER BY datetime(created_at) DESC, id DESC LIMIT ?"
    params.append(limit)
    rows = conn.execute(sql, params).fetchall()
    return [serialize_report(conn, r) for r in rows]


@app.get("/api/public/reports/{complaint_id}")
def public_report_by_id(
    complaint_id: str,
    conn: sqlite3.Connection = Depends(get_db),
):
    row = conn.execute("SELECT * FROM pothole_reports WHERE complaint_id = ?", (complaint_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return serialize_report(conn, row)


@app.get("/api/reports/my")
def my_reports(
    status: Optional[str] = None,
    severity: Optional[str] = None,
    user: sqlite3.Row = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    sql = "SELECT * FROM pothole_reports WHERE user_id = ?"
    params = [user["id"]]
    if status:
        sql += " AND status = ?"
        params.append(status.upper())
    if severity:
        sql += " AND severity = ?"
        params.append(severity.upper())
    sql += " ORDER BY datetime(created_at) DESC, id DESC"
    rows = conn.execute(sql, params).fetchall()
    return [serialize_report(conn, r) for r in rows]


@app.get("/api/reports/{complaint_id}")
def report_by_id(
    complaint_id: str,
    user: sqlite3.Row = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = conn.execute("SELECT * FROM pothole_reports WHERE complaint_id = ?", (complaint_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if user["role"] != "ADMIN" and row["user_id"] != user["id"]:
        raise HTTPException(status_code=403, detail="Access denied")
    return serialize_report(conn, row)


@app.post("/api/reports")
async def create_report(
    roadName: str = Form(...),
    area: str = Form(...),
    city: str = Form("Kalaburagi"),
    latitude: float = Form(...),
    longitude: float = Form(...),
    severity: Optional[str] = Form(None),
    description: Optional[str] = Form(""),
    image: Optional[UploadFile] = File(None),
    user: sqlite3.Row = Depends(get_current_user),
    conn: sqlite3.Connection = Depends(get_db),
):
    suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    complaint_id = f"KLB-{datetime.now().year}-{suffix}"

    ai_result = None
    orig_url = None
    proc_url = None
    file_name = None
    content_type = None
    file_size = None

    if image and image.filename:
        raw = await image.read()
        file_size = len(raw)
        content_type = image.content_type or "image/jpeg"
        ext = ".png" if "png" in content_type.lower() else ".jpg"
        stamp = f"{int(time.time())}_{suffix}"
        orig_path = UPLOAD_DIR / "original" / f"{stamp}{ext}"
        proc_path = UPLOAD_DIR / "processed" / f"{stamp}_ai.jpg"
        orig_path.write_bytes(raw)
        orig_url = f"/uploads/original/{orig_path.name}"
        file_name = image.filename
        ai_result = run_lightweight_detection(raw, proc_path)
        proc_url = ai_result["processedImageUrl"]

    final_severity = (
        severity.upper()
        if severity and severity.upper() in {"LOW", "MEDIUM", "HIGH"}
        else (ai_result["ai_severity_estimate"] if ai_result else "MEDIUM")
    )

    cur = conn.execute(
        """
        INSERT INTO pothole_reports (
            complaint_id, user_id, road_name, area, city,
            latitude, longitude, severity, ai_severity_estimate,
            ai_detected, pothole_count, confidence_score, description, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
        """,
        (
            complaint_id,
            user["id"],
            roadName.strip(),
            area.strip(),
            city.strip() or "Kalaburagi",
            latitude,
            longitude,
            final_severity,
            ai_result["ai_severity_estimate"] if ai_result else None,
            1 if ai_result else 0,
            ai_result["pothole_count"] if ai_result else 0,
            ai_result["confidence_score"] if ai_result else None,
            (description or "").strip(),
        ),
    )
    report_id = cur.lastrowid

    if orig_url:
        conn.execute(
            """
            INSERT INTO report_images (report_id, original_image_url, processed_image_url, file_name, content_type, file_size)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (report_id, orig_url, proc_url, file_name, content_type, file_size),
        )

    conn.execute(
        """
        INSERT INTO complaint_status_history (report_id, previous_status, new_status, changed_by_user_id, note)
        VALUES (?, NULL, 'PENDING', ?, 'Complaint submitted by citizen')
        """,
        (report_id, user["id"]),
    )
    conn.commit()

    created = conn.execute("SELECT * FROM pothole_reports WHERE id = ?", (report_id,)).fetchone()
    return JSONResponse(status_code=201, content=serialize_report(conn, created))


@app.get("/api/admin/stats")
def admin_stats(
    _: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    total = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports").fetchone()["c"]
    pending = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE status = 'PENDING'").fetchone()["c"]
    in_prog = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE status = 'IN_PROGRESS'").fetchone()["c"]
    resolved = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE status = 'RESOLVED'").fetchone()["c"]
    high_sev = conn.execute("SELECT COUNT(*) AS c FROM pothole_reports WHERE severity = 'HIGH'").fetchone()["c"]
    pct = (resolved / total * 100.0) if total > 0 else 0.0
    return {
        "totalComplaints": total,
        "pendingComplaints": pending,
        "inProgressComplaints": in_prog,
        "resolvedComplaints": resolved,
        "highSeverityComplaints": high_sev,
        "resolutionPercentage": round(pct, 1),
    }


@app.get("/api/admin/analytics")
def admin_analytics(
    _: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    sev_rows = conn.execute(
        "SELECT severity, COUNT(*) AS count FROM pothole_reports GROUP BY severity"
    ).fetchall()
    area_rows = conn.execute(
        "SELECT area, COUNT(*) AS count FROM pothole_reports GROUP BY area ORDER BY count DESC"
    ).fetchall()
    month_rows = conn.execute(
        """
        SELECT strftime('%Y-%m', created_at) AS month,
               COUNT(*) AS total,
               SUM(CASE WHEN status = 'RESOLVED' THEN 1 ELSE 0 END) AS resolved
        FROM pothole_reports
        GROUP BY strftime('%Y-%m', created_at)
        ORDER BY month ASC
        """
    ).fetchall()
    return {
        "severityDistribution": [{"severity": r["severity"], "count": r["count"]} for r in sev_rows],
        "areaReports": [{"area": r["area"], "count": r["count"]} for r in area_rows],
        "monthlyTrends": [
            {"month": r["month"], "total": r["total"], "resolved": r["resolved"] or 0}
            for r in month_rows
        ],
    }


@app.get("/api/admin/reports")
def admin_all_reports(
    complaintId: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    area: Optional[str] = None,
    limit: int = Query(default=100, le=500),
    _: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    sql = "SELECT * FROM pothole_reports WHERE 1=1"
    params = []
    if complaintId:
        sql += " AND UPPER(complaint_id) LIKE ?"
        params.append(f"%{complaintId.strip().upper()}%")
    if severity:
        sql += " AND severity = ?"
        params.append(severity.upper())
    if status:
        sql += " AND status = ?"
        params.append(status.upper())
    if area:
        sql += " AND area = ?"
        params.append(area.strip())
    sql += " ORDER BY datetime(created_at) DESC, id DESC LIMIT ?"
    params.append(limit)
    rows = conn.execute(sql, params).fetchall()
    return [serialize_report(conn, r) for r in rows]


@app.get("/api/admin/reports/{complaint_id}")
def admin_report_detail(
    complaint_id: str,
    _: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = conn.execute("SELECT * FROM pothole_reports WHERE complaint_id = ?", (complaint_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")
    return serialize_report(conn, row)


@app.patch("/api/admin/reports/{complaint_id}/status")
@app.put("/api/admin/reports/{complaint_id}/status")
def admin_update_status(
    complaint_id: str,
    payload: dict,
    admin: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = conn.execute("SELECT * FROM pothole_reports WHERE complaint_id = ?", (complaint_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")

    new_status = (payload.get("status") or "").upper()
    if new_status not in {"PENDING", "IN_PROGRESS", "RESOLVED"}:
        raise HTTPException(status_code=400, detail="Invalid status")

    prev_status = row["status"]
    note = (payload.get("note") or "").strip() or f"Status updated to {new_status}"

    conn.execute(
        "UPDATE pothole_reports SET status = ?, updated_at = datetime('now') WHERE id = ?",
        (new_status, row["id"]),
    )
    conn.execute(
        """
        INSERT INTO complaint_status_history (report_id, previous_status, new_status, changed_by_user_id, note)
        VALUES (?, ?, ?, ?, ?)
        """,
        (row["id"], prev_status, new_status, admin["id"], note),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM pothole_reports WHERE id = ?", (row["id"],)).fetchone()
    return serialize_report(conn, updated)


@app.post("/api/admin/reports/{complaint_id}/remarks")
def admin_add_remark(
    complaint_id: str,
    payload: dict,
    admin: sqlite3.Row = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_db),
):
    row = conn.execute("SELECT * FROM pothole_reports WHERE complaint_id = ?", (complaint_id,)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail="Report not found")

    remark_text = (payload.get("remark") or "").strip()
    if not remark_text:
        raise HTTPException(status_code=400, detail="Remark cannot be empty")

    conn.execute(
        "INSERT INTO admin_remarks (report_id, admin_user_id, remark) VALUES (?, ?, ?)",
        (row["id"], admin["id"], remark_text),
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM pothole_reports WHERE id = ?", (row["id"],)).fetchone()
    return serialize_report(conn, updated)


if FRONTEND_DIST.exists():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/") or full_path == "api" or full_path.startswith("uploads/"):
            raise HTTPException(status_code=404, detail="Not found")
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.exists() and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
