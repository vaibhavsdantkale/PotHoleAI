package com.potholeai.dto;

import com.potholeai.entity.ComplaintStatus;
import com.potholeai.entity.Severity;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public class ReportDtos {

    public record AiDetectionResultDto(
        boolean aiAvailable,
        int potholeCount,
        Double confidenceScore,
        Severity estimatedSeverity,
        String processedImageBase64,
        String processedImageUrl,
        String message
    ) {}

    public record StatusHistoryDto(
        Long id,
        ComplaintStatus previousStatus,
        ComplaintStatus newStatus,
        String changedByName,
        String note,
        LocalDateTime changedAt
    ) {}

    public record AdminRemarkDto(
        Long id,
        String adminName,
        String remark,
        LocalDateTime createdAt
    ) {}

    public record ReportSummaryDto(
        Long id,
        String complaintId,
        String roadName,
        String area,
        String city,
        Double latitude,
        Double longitude,
        Severity severity,
        Severity aiSeverityEstimate,
        boolean aiDetected,
        Integer potholeCount,
        Double confidenceScore,
        ComplaintStatus status,
        String reporterName,
        String originalImageUrl,
        String processedImageUrl,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
    ) {}

    public record ReportDetailDto(
        Long id,
        String complaintId,
        String roadName,
        String area,
        String city,
        Double latitude,
        Double longitude,
        Severity severity,
        Severity aiSeverityEstimate,
        boolean aiDetected,
        Integer potholeCount,
        Double confidenceScore,
        String description,
        ComplaintStatus status,
        String reporterName,
        String reporterEmail,
        String originalImageUrl,
        String processedImageUrl,
        List<StatusHistoryDto> statusHistory,
        List<AdminRemarkDto> remarks,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
    ) {}

    public record UpdateStatusRequest(
        @NotNull(message = "Status is required")
        ComplaintStatus status,
        String note
    ) {}

    public record AddRemarkRequest(
        @NotBlank(message = "Remark cannot be empty")
        String remark
    ) {}

    public record PublicStatsDto(
        long totalReports,
        long resolvedReports,
        long pendingReports,
        double resolutionRate
    ) {}

    public record AdminStatsDto(
        long totalComplaints,
        long pendingComplaints,
        long inProgressComplaints,
        long resolvedComplaints,
        long highSeverityComplaints,
        double resolutionPercentage
    ) {}

    public record MonthlyTrendItem(String month, long total, long resolved) {}
    public record SeverityCountItem(String severity, long count) {}
    public record AreaCountItem(String area, long count) {}

    public record AnalyticsDto(
        List<MonthlyTrendItem> monthlyTrends,
        List<SeverityCountItem> severityDistribution,
        List<AreaCountItem> areaReports
    ) {}
}
