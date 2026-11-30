package com.potholeai.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pothole_reports", indexes = {
    @Index(name = "idx_reports_complaint_id", columnList = "complaint_id", unique = true),
    @Index(name = "idx_reports_status", columnList = "status"),
    @Index(name = "idx_reports_severity", columnList = "severity"),
    @Index(name = "idx_reports_area", columnList = "area")
})
public class PotholeReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_id", nullable = false, unique = true, length = 32)
    private String complaintId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "road_name", nullable = false, length = 200)
    private String roadName;

    @Column(nullable = false, length = 120)
    private String area;

    @Column(nullable = false, length = 80)
    private String city = "Kalaburagi";

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private Severity severity;

    @Enumerated(EnumType.STRING)
    @Column(name = "ai_severity_estimate", length = 16)
    private Severity aiSeverityEstimate;

    @Column(name = "ai_detected", nullable = false)
    private boolean aiDetected = false;

    @Column(name = "pothole_count")
    private Integer potholeCount = 0;

    @Column(name = "confidence_score")
    private Double confidenceScore;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ComplaintStatus status = ComplaintStatus.PENDING;

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReportImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("changedAt ASC")
    private List<ComplaintStatusHistory> statusHistory = new ArrayList<>();

    @OneToMany(mappedBy = "report", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    private List<AdminRemark> remarks = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getComplaintId() { return complaintId; }
    public void setComplaintId(String complaintId) { this.complaintId = complaintId; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getRoadName() { return roadName; }
    public void setRoadName(String roadName) { this.roadName = roadName; }

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Severity getSeverity() { return severity; }
    public void setSeverity(Severity severity) { this.severity = severity; }

    public Severity getAiSeverityEstimate() { return aiSeverityEstimate; }
    public void setAiSeverityEstimate(Severity aiSeverityEstimate) { this.aiSeverityEstimate = aiSeverityEstimate; }

    public boolean isAiDetected() { return aiDetected; }
    public void setAiDetected(boolean aiDetected) { this.aiDetected = aiDetected; }

    public Integer getPotholeCount() { return potholeCount; }
    public void setPotholeCount(Integer potholeCount) { this.potholeCount = potholeCount; }

    public Double getConfidenceScore() { return confidenceScore; }
    public void setConfidenceScore(Double confidenceScore) { this.confidenceScore = confidenceScore; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }

    public List<ReportImage> getImages() { return images; }
    public List<ComplaintStatusHistory> getStatusHistory() { return statusHistory; }
    public List<AdminRemark> getRemarks() { return remarks; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
