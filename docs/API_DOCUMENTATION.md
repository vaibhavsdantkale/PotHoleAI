# PotholeAI REST API Documentation

Base URL (Development): `http://localhost:8080/api`

## Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new citizen account (`fullName`, `email`, `phone`, `city`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`, returns JWT `token` and `user` |

## User Profile (`/api/users`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/users/me` | Authenticated | Get current user's profile |
| `PUT` | `/api/users/me` | Authenticated | Update `fullName`, `phone`, `city` |

## Public Map & Statistics (`/api/public`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/public/reports` | Public | List reports for map (`?severity=HIGH&status=PENDING&limit=50`) |
| `GET` | `/api/public/stats` | Public | Aggregate counts (`totalReports`, `resolvedReports`, `pendingReports`, `resolutionRate`) |

## Citizen Reports (`/api/reports`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/reports/analyze` | Authenticated | Multipart `image` -> runs YOLO detection via FastAPI |
| `POST` | `/api/reports` | Authenticated | Multipart `image`, `roadName`, `area`, `city`, `latitude`, `longitude`, `severity`, `description` |
| `GET` | `/api/reports/my` | Authenticated | List complaints submitted by the logged-in citizen |
| `GET` | `/api/reports/{complaintId}` | Owner / Admin | Full report detail including images, status history, and remarks |

## Admin Operations (`/api/admin`)

Requires `ROLE_ADMIN` JWT token.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/admin/stats` | Total, pending, in-progress, resolved, high-severity, and resolution % |
| `GET` | `/api/admin/analytics` | Monthly trends, severity distribution, and area-wise counts |
| `GET` | `/api/admin/reports` | Filter by `complaintId`, `severity`, `status`, `area` |
| `GET` | `/api/admin/reports/{complaintId}` | Full admin report view |
| `PATCH` | `/api/admin/reports/{complaintId}/status` | Update status (`PENDING`, `IN_PROGRESS`, `RESOLVED`) with optional `note` |
| `POST` | `/api/admin/reports/{complaintId}/remarks` | Add an official administrative `remark` |

## FastAPI AI Service (`http://localhost:8000`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Returns `model_loaded` boolean and configured `model_path` |
| `POST` | `/detect` | Accepts multipart `file` (JPG/PNG), returns `pothole_count`, `max_confidence`, `estimated_severity`, `detections`, and `processed_image_base64` |
