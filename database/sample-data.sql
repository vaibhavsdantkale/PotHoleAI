-- PotholeAI Sample Seed Data for Kalaburagi (Gulbarga), Karnataka
-- Demo Password for seeded accounts: Password@123

USE potholeai_db;

INSERT INTO users (full_name, email, password_hash, phone, city, role) VALUES
('Kalaburagi Municipal Admin', 'admin@potholeai.civic', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91 8472000100', 'Kalaburagi', 'ADMIN'),
('Aarav Patil', 'aarav.patil@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91 9845011223', 'Kalaburagi', 'CITIZEN'),
('Priya Kulkarni', 'priya.k@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+91 9845044556', 'Kalaburagi', 'CITIZEN');

INSERT INTO pothole_reports (
    complaint_id, user_id, road_name, area, city,
    latitude, longitude, severity, ai_severity_estimate,
    ai_detected, pothole_count, confidence_score, description, status
) VALUES
('KLB-2026-A101B2', 2, 'Sedam Road near Central Bus Stand', 'Sedam Road', 'Kalaburagi', 17.3248, 76.8472, 'HIGH', 'HIGH', TRUE, 3, 0.91, 'Deep pothole cluster near bus bay causing severe traffic slowdown.', 'IN_PROGRESS'),
('KLB-2026-C202D3', 3, 'Super Market Main Circle', 'Super Market', 'Kalaburagi', 17.3351, 76.8349, 'MEDIUM', 'MEDIUM', TRUE, 2, 0.84, 'Noticeable asphalt erosion near market entrance.', 'PENDING'),
('KLB-2026-E303F4', 2, 'Station Road Railway Underpass', 'Station Road', 'Kalaburagi', 17.3194, 76.8295, 'LOW', 'LOW', TRUE, 1, 0.78, 'Small surface pothole along left lane.', 'RESOLVED'),
('KLB-2026-G404H5', 3, 'Jewargi Cross Main Road', 'Jewargi Road', 'Kalaburagi', 17.3092, 76.8261, 'HIGH', 'HIGH', TRUE, 4, 0.93, 'Waterlogged crater dangerous for two-wheelers at night.', 'PENDING'),
('KLB-2026-J505K6', 2, 'Timmapuri Circle Junction', 'Timmapuri Circle', 'Kalaburagi', 17.3312, 76.8316, 'MEDIUM', 'MEDIUM', FALSE, 0, NULL, 'Broken road edge near signal.', 'IN_PROGRESS');

INSERT INTO complaint_status_history (report_id, previous_status, new_status, changed_by_user_id, note) VALUES
(1, NULL, 'PENDING', 2, 'Complaint submitted by citizen'),
(1, 'PENDING', 'IN_PROGRESS', 1, 'Assigned to Ward 14 road maintenance team'),
(2, NULL, 'PENDING', 3, 'Complaint submitted by citizen'),
(3, NULL, 'PENDING', 2, 'Complaint submitted by citizen'),
(3, 'PENDING', 'IN_PROGRESS', 1, 'Patching crew dispatched'),
(3, 'IN_PROGRESS', 'RESOLVED', 1, 'Hot-mix asphalt repair completed'),
(4, NULL, 'PENDING', 3, 'Complaint submitted by citizen'),
(5, NULL, 'PENDING', 2, 'Complaint submitted by citizen'),
(5, 'PENDING', 'IN_PROGRESS', 1, 'Inspection scheduled');

INSERT INTO admin_remarks (report_id, admin_user_id, remark) VALUES
(1, 1, 'Site inspected by Junior Engineer. Bitumen patching scheduled within 48 hours.'),
(3, 1, 'Road surface restored and verified.');
