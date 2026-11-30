-- PotholeAI MySQL Database Schema
-- Target: MySQL 8.0+

CREATE DATABASE IF NOT EXISTS potholeai_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE potholeai_db;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(25),
    city VARCHAR(80) DEFAULT 'Kalaburagi',
    role ENUM('CITIZEN', 'ADMIN') NOT NULL DEFAULT 'CITIZEN',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. Pothole Reports Table
CREATE TABLE IF NOT EXISTS pothole_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id VARCHAR(32) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    road_name VARCHAR(200) NOT NULL,
    area VARCHAR(120) NOT NULL,
    city VARCHAR(80) NOT NULL DEFAULT 'Kalaburagi',
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    severity ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL,
    ai_severity_estimate ENUM('LOW', 'MEDIUM', 'HIGH') NULL,
    ai_detected BOOLEAN NOT NULL DEFAULT FALSE,
    pothole_count INT DEFAULT 0,
    confidence_score DOUBLE NULL,
    description TEXT,
    status ENUM('PENDING', 'IN_PROGRESS', 'RESOLVED') NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reports_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_reports_complaint_id (complaint_id),
    INDEX idx_reports_status (status),
    INDEX idx_reports_severity (severity),
    INDEX idx_reports_area (area),
    INDEX idx_reports_created_at (created_at)
) ENGINE=InnoDB;

-- 3. Report Images Table
CREATE TABLE IF NOT EXISTS report_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL,
    original_image_url VARCHAR(500) NOT NULL,
    processed_image_url VARCHAR(500) NULL,
    file_name VARCHAR(255),
    content_type VARCHAR(60),
    file_size BIGINT,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_images_report FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE,
    INDEX idx_images_report_id (report_id)
) ENGINE=InnoDB;

-- 4. Complaint Status History Table
CREATE TABLE IF NOT EXISTS complaint_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL,
    previous_status ENUM('PENDING', 'IN_PROGRESS', 'RESOLVED') NULL,
    new_status ENUM('PENDING', 'IN_PROGRESS', 'RESOLVED') NOT NULL,
    changed_by_user_id BIGINT NULL,
    note VARCHAR(500),
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_report FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_history_report_id (report_id)
) ENGINE=InnoDB;

-- 5. Admin Remarks Table
CREATE TABLE IF NOT EXISTS admin_remarks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL,
    admin_user_id BIGINT NOT NULL,
    remark TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_remarks_report FOREIGN KEY (report_id) REFERENCES pothole_reports(id) ON DELETE CASCADE,
    CONSTRAINT fk_remarks_admin FOREIGN KEY (admin_user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_remarks_report_id (report_id)
) ENGINE=InnoDB;
