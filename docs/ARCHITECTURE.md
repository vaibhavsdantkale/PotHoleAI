# PotholeAI Architecture

## System Overview

PotholeAI is structured as three independent services backed by a central MySQL 8.0 database:

1. **React Frontend (`frontend/`)**: Single-page application built with React 18 (JavaScript), Tailwind CSS, Framer Motion, Leaflet + OpenStreetMap, Recharts, and Axios. Handles live camera capture (`MediaDevices.getUserMedia` + HTML Canvas), GPS geolocation, interactive Kalaburagi maps, and citizen/admin dashboards.
2. **Spring Boot Backend (`backend/`)**: Java 21 / Spring Boot 3.4 REST API with Spring Security, JWT authentication, BCrypt password hashing, Spring Data JPA, and multipart file upload handling. Serves as the single source of truth for business logic, persistence, and AI service orchestration.
3. **FastAPI AI Service (`ai-service/`)**: Python FastAPI microservice dedicated exclusively to YOLOv8 + OpenCV pothole detection, bounding-box annotation, and geometry-based severity estimation.

```
[ React SPA (Vite / Nginx) ]
          |  REST + JWT (Axios)
          v
[ Spring Boot API (:8080) ]  <--->  [ MySQL 8.0 (:3306) ]
          |  Multipart Image (POST /detect)
          v
[ FastAPI + YOLOv8 (:8000) ]
```

## Fault-Tolerant AI Workflow

- If the FastAPI service is offline or `pothole_yolov8.pt` weights are not yet configured, `AiIntegrationService` returns `aiAvailable: false` with an informative message.
- Citizens can still select severity manually (`LOW`, `MEDIUM`, `HIGH`) and submit complaints without any application crash or fabricated AI output.

## Production & Cloud Deployment Considerations

- **Ephemeral Filesystems**: On cloud hosts (Render/Railway), local `./uploads` directories reset on redeploy. Mount a persistent disk volume at `/app/uploads` (as configured in `docker-compose.yml`) or swap `FileStorageService` to S3-compatible object storage.
- **HTTPS**: Live camera (`getUserMedia`) and GPS (`navigator.geolocation`) require HTTPS in production browsers (both `localhost` and `https://` are treated as secure contexts).
