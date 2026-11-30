# PotholeAI — AI-Powered Road Damage Detection & Reporting

> **Smarter Roads. Safer Journeys.**  
> Built for **Kalaburagi (Gulbarga), Karnataka, India**.

PotholeAI is a full-stack civic-tech platform that enables citizens to report potholes and road damage using live camera capture, GPS coordinates, interactive OpenStreetMap views, and YOLOv8 computer vision—paired with a municipal administrator analytics dashboard.

---

## Problem Statement

Urban road damage in growing cities like Kalaburagi often goes unreported or lacks standardized severity prioritization. Citizens have no unified, transparent way to submit geo-tagged photographic evidence, and municipal engineers lack real-time severity heatmaps and resolution tracking.

## Key Features

- **Live Camera Capture & Gallery Upload**: Browser-based rear-camera capture (`MediaDevices.getUserMedia` + HTML Canvas) with camera flip, torch/flashlight toggle, retake, and drag-and-drop JPG/PNG upload.
- **YOLO + OpenCV AI Detection**: FastAPI vision service detects potholes, draws bounding boxes, returns confidence scores, and estimates severity (`LOW`, `MEDIUM`, `HIGH`), with graceful fallback to manual severity if AI weights are offline.
- **GPS & Interactive Kalaburagi Map**: Leaflet + OpenStreetMap integration with automatic GPS capture, manual click-to-pin coordinates, severity-colored markers, and status filters.
- **Citizen Portal**: Registration, JWT login, report submission with unique Complaint IDs (`KLB-YYYY-XXXXXX`), personal dashboard, and status timeline tracking.
- **Admin Dashboard**: Role-protected municipal console with Recharts analytics (monthly trends, severity distribution, area-wise breakdown), report search/filtering, status updates, and official remarks.

---

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18 (JavaScript), Vite, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios, Leaflet, Recharts |
| **Backend** | Java 21, Spring Boot 3.4, Spring Security, Spring Data JPA, JWT (`jjwt`), BCrypt, Maven |
| **AI Service** | Python 3.11+, FastAPI, Ultralytics YOLO, OpenCV |
| **Database** | MySQL 8.0 |

---

## Architecture Diagram

```text
  [ React Frontend (:5173) ]
             │
             │  REST + JWT (Axios)
             ▼
  [ Spring Boot Backend (:8080) ] ──────► [ MySQL 8.0 (:3306) ]
             │
             │  Multipart Image (POST /detect)
             ▼
  [ FastAPI + YOLOv8 AI Service (:8000) ]
```

---

## Folder Structure

```text
PotholeAI/
├── frontend/               # React + Tailwind + Framer Motion + Leaflet
├── backend/                # Java Spring Boot + Spring Security + JPA
├── ai-service/             # Python FastAPI + YOLO + OpenCV
├── database/               # MySQL schema.sql and sample-data.sql
├── docs/                   # Architecture, API docs, screenshots
├── docker-compose.yml
├── .gitignore
├── .gitattributes
├── LICENSE
└── README.md
```

---

## Local Setup Instructions

### 1. MySQL Setup

Create the database and load the schema + sample Kalaburagi data:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/sample-data.sql
```

Seeded demo accounts (password: `Password@123`):
- **Admin**: `admin@potholeai.civic`
- **Citizen**: `aarav.patil@example.com`

### 2. AI Service Setup (Python FastAPI + YOLO)

```bash
cd ai-service
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Place your trained YOLOv8 pothole weights at `ai-service/models/pothole_yolov8.pt` (see [ai-service/models/README.md](ai-service/models/README.md)), then start the server:

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Spring Boot Backend Setup

```bash
cd backend
cp .env.example .env
```

Set `DB_PASSWORD` and `JWT_SECRET` in your environment (or `application.yml`), then run:

```bash
mvn spring-boot:run
```

Backend runs on `http://localhost:8080`. Health check: `http://localhost:8080/actuator/health`.

### 4. React Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

---

## Docker Compose (Full Stack)

```bash
docker compose up --build
```

- Frontend: `http://localhost`
- Backend: `http://localhost:8080`
- AI Service: `http://localhost:8000`
- MySQL: `localhost:3306`

---

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [REST API Documentation](docs/API_DOCUMENTATION.md)
- [YOLO Model Configuration](ai-service/models/README.md)

---

## Deployment Notes

- **Frontend**: Deploy `frontend/` to Vercel or Netlify with `VITE_API_BASE_URL` pointing to your backend URL.
- **Backend**: Deploy `backend/` to Render or Railway with a managed MySQL instance and a persistent disk mounted at `UPLOAD_DIR` (or object storage).
- **AI Service**: Deploy `ai-service/` to Render or Railway and mount/provide `pothole_yolov8.pt`.
- **HTTPS**: Required in production for browser camera (`getUserMedia`) and GPS (`geolocation`).

---

## Uploading to GitHub

### Using Git Commands

```bash
git init
git add .
git commit -m "Initial PotholeAI project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

### Using GitHub Desktop

1. Open **GitHub Desktop** and choose **File -> Add Local Repository**.
2. Select the `PotholeAI` folder.
3. Review changed files (ensure `.env`, `node_modules/`, `.venv/`, `target/`, and `.pt` weights are ignored).
4. Enter commit summary `Initial PotholeAI project` and click **Commit to main**.
5. Click **Publish repository** to push to GitHub.

---

## Future Improvements

- Multi-city onboarding across Karnataka districts
- Automated SMS/WhatsApp status alerts for citizens
- Cloud object storage (AWS S3 / Cloudflare R2) for road imagery
- Duplicate pothole clustering within a configurable GPS radius

## License

Licensed under the [MIT License](LICENSE).
