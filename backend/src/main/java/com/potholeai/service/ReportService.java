package com.potholeai.service;

import com.potholeai.dto.ReportDtos.*;
import com.potholeai.entity.*;
import com.potholeai.exception.ApiException;
import com.potholeai.repository.PotholeReportRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final PotholeReportRepository reportRepository;
    private final FileStorageService fileStorageService;
    private final AiIntegrationService aiIntegrationService;
    private final AuthService authService;

    public ReportService(
            PotholeReportRepository reportRepository,
            FileStorageService fileStorageService,
            AiIntegrationService aiIntegrationService,
            AuthService authService
    ) {
        this.reportRepository = reportRepository;
        this.fileStorageService = fileStorageService;
        this.aiIntegrationService = aiIntegrationService;
        this.authService = authService;
    }

    @Transactional
    public ReportDetailDto createReport(
            String userEmail,
            MultipartFile image,
            String roadName,
            String area,
            String city,
            Double latitude,
            Double longitude,
            Severity severity,
            String description
    ) {
        User user = authService.getByEmail(userEmail);
        String originalUrl = fileStorageService.saveOriginalImage(image);

        AiDetectionResultDto aiResult = aiIntegrationService.detectPotholes(image);
        String processedUrl = null;
        if (aiResult.aiAvailable() && aiResult.processedImageBase64() != null) {
            processedUrl = fileStorageService.saveProcessedBase64Image(aiResult.processedImageBase64());
        }

        PotholeReport report = new PotholeReport();
        report.setComplaintId(generateUniqueComplaintId());
        report.setUser(user);
        report.setRoadName(roadName.trim());
        report.setArea(area.trim());
        report.setCity(city != null && !city.isBlank() ? city.trim() : "Kalaburagi");
        report.setLatitude(latitude);
        report.setLongitude(longitude);
        report.setSeverity(severity);
        report.setAiDetected(aiResult.aiAvailable());
        report.setAiSeverityEstimate(aiResult.estimatedSeverity());
        report.setPotholeCount(aiResult.potholeCount());
        report.setConfidenceScore(aiResult.confidenceScore());
        report.setDescription(description != null ? description.trim() : null);
        report.setStatus(ComplaintStatus.PENDING);

        ReportImage imgEntity = new ReportImage();
        imgEntity.setReport(report);
        imgEntity.setOriginalImageUrl(originalUrl);
        imgEntity.setProcessedImageUrl(processedUrl);
        imgEntity.setFileName(image.getOriginalFilename());
        imgEntity.setContentType(image.getContentType());
        imgEntity.setFileSize(image.getSize());
        report.getImages().add(imgEntity);

        ComplaintStatusHistory initialHistory = new ComplaintStatusHistory();
        initialHistory.setReport(report);
        initialHistory.setPreviousStatus(null);
        initialHistory.setNewStatus(ComplaintStatus.PENDING);
        initialHistory.setChangedBy(user);
        initialHistory.setNote("Complaint submitted by citizen");
        report.getStatusHistory().add(initialHistory);

        PotholeReport saved = reportRepository.save(report);
        return toDetailDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryDto> getMyReports(String userEmail) {
        User user = authService.getByEmail(userEmail);
        return reportRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::toSummaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReportDetailDto getCitizenReport(String complaintId, String userEmail) {
        User user = authService.getByEmail(userEmail);
        PotholeReport report = reportRepository.findByComplaintId(complaintId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found: " + complaintId));

        if (!report.getUser().getId().equals(user.getId()) && user.getRole() != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have permission to view this complaint");
        }
        return toDetailDto(report);
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryDto> getPublicReports(Severity severity, ComplaintStatus status, Integer limit) {
        List<PotholeReport> reports = reportRepository.searchReports(null, severity, status, null);
        if (limit != null && limit > 0 && reports.size() > limit) {
            reports = reports.subList(0, limit);
        }
        return reports.stream().map(this::toSummaryDto).toList();
    }

    @Transactional(readOnly = true)
    public PublicStatsDto getPublicStats() {
        long total = reportRepository.count();
        long resolved = reportRepository.countByStatus(ComplaintStatus.RESOLVED);
        long pending = reportRepository.countByStatus(ComplaintStatus.PENDING);
        double rate = total > 0 ? (resolved * 100.0) / total : 0.0;
        return new PublicStatsDto(total, resolved, pending, rate);
    }

    @Transactional(readOnly = true)
    public List<ReportSummaryDto> searchAdminReports(
            String complaintId,
            Severity severity,
            ComplaintStatus status,
            String area
    ) {
        String idFilter = (complaintId != null && !complaintId.isBlank()) ? complaintId.trim() : null;
        String areaFilter = (area != null && !area.isBlank()) ? area.trim() : null;
        return reportRepository.searchReports(idFilter, severity, status, areaFilter)
                .stream()
                .map(this::toSummaryDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public ReportDetailDto getAdminReport(String complaintId) {
        PotholeReport report = reportRepository.findByComplaintId(complaintId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found: " + complaintId));
        return toDetailDto(report);
    }

    @Transactional
    public ReportDetailDto updateStatus(String complaintId, UpdateStatusRequest request, String adminEmail) {
        User admin = authService.getByEmail(adminEmail);
        PotholeReport report = reportRepository.findByComplaintId(complaintId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found: " + complaintId));

        ComplaintStatus previous = report.getStatus();
        report.setStatus(request.status());

        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setReport(report);
        history.setPreviousStatus(previous);
        history.setNewStatus(request.status());
        history.setChangedBy(admin);
        history.setNote(request.note() != null && !request.note().isBlank()
                ? request.note().trim()
                : "Status updated by administrator");
        report.getStatusHistory().add(history);

        return toDetailDto(reportRepository.save(report));
    }

    @Transactional
    public ReportDetailDto addRemark(String complaintId, AddRemarkRequest request, String adminEmail) {
        User admin = authService.getByEmail(adminEmail);
        PotholeReport report = reportRepository.findByComplaintId(complaintId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Complaint not found: " + complaintId));

        AdminRemark remark = new AdminRemark();
        remark.setReport(report);
        remark.setAdminUser(admin);
        remark.setRemark(request.remark().trim());
        report.getRemarks().add(remark);

        return toDetailDto(reportRepository.save(report));
    }

    @Transactional(readOnly = true)
    public AdminStatsDto getAdminStats() {
        long total = reportRepository.count();
        long pending = reportRepository.countByStatus(ComplaintStatus.PENDING);
        long inProgress = reportRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = reportRepository.countByStatus(ComplaintStatus.RESOLVED);
        long highSeverity = reportRepository.countBySeverity(Severity.HIGH);
        double pct = total > 0 ? (resolved * 100.0) / total : 0.0;
        return new AdminStatsDto(total, pending, inProgress, resolved, highSeverity, pct);
    }

    @Transactional(readOnly = true)
    public AnalyticsDto getAnalytics() {
        List<PotholeReport> all = reportRepository.findAllByOrderByCreatedAtDesc();

        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("MMM yyyy");
        Map<String, long[]> monthlyMap = new LinkedHashMap<>();
        for (PotholeReport r : all) {
            String key = r.getCreatedAt().format(monthFmt);
            monthlyMap.putIfAbsent(key, new long[]{0, 0});
            monthlyMap.get(key)[0]++;
            if (r.getStatus() == ComplaintStatus.RESOLVED) {
                monthlyMap.get(key)[1]++;
            }
        }
        List<MonthlyTrendItem> monthlyTrends = new ArrayList<>();
        monthlyMap.forEach((m, counts) -> monthlyTrends.add(new MonthlyTrendItem(m, counts[0], counts[1])));
        Collections.reverse(monthlyTrends);

        List<SeverityCountItem> severityDist = Arrays.stream(Severity.values())
                .map(sev -> new SeverityCountItem(sev.name(), reportRepository.countBySeverity(sev)))
                .toList();

        Map<String, Long> areaCounts = all.stream()
                .collect(Collectors.groupingBy(PotholeReport::getArea, Collectors.counting()));
        List<AreaCountItem> areaReports = areaCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(e -> new AreaCountItem(e.getKey(), e.getValue()))
                .toList();

        return new AnalyticsDto(monthlyTrends, severityDist, areaReports);
    }

    private String generateUniqueComplaintId() {
        int year = LocalDate.now().getYear();
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "KLB-" + year + "-" + suffix;
    }

    private ReportSummaryDto toSummaryDto(PotholeReport r) {
        ReportImage img = r.getImages().isEmpty() ? null : r.getImages().get(0);
        return new ReportSummaryDto(
                r.getId(),
                r.getComplaintId(),
                r.getRoadName(),
                r.getArea(),
                r.getCity(),
                r.getLatitude(),
                r.getLongitude(),
                r.getSeverity(),
                r.getAiSeverityEstimate(),
                r.isAiDetected(),
                r.getPotholeCount(),
                r.getConfidenceScore(),
                r.getStatus(),
                r.getUser().getFullName(),
                img != null ? img.getOriginalImageUrl() : null,
                img != null ? img.getProcessedImageUrl() : null,
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }

    private ReportDetailDto toDetailDto(PotholeReport r) {
        ReportImage img = r.getImages().isEmpty() ? null : r.getImages().get(0);
        List<StatusHistoryDto> history = r.getStatusHistory().stream()
                .map(h -> new StatusHistoryDto(
                        h.getId(),
                        h.getPreviousStatus(),
                        h.getNewStatus(),
                        h.getChangedBy() != null ? h.getChangedBy().getFullName() : "System",
                        h.getNote(),
                        h.getChangedAt()
                ))
                .toList();
        List<AdminRemarkDto> remarks = r.getRemarks().stream()
                .map(rem -> new AdminRemarkDto(
                        rem.getId(),
                        rem.getAdminUser().getFullName(),
                        rem.getRemark(),
                        rem.getCreatedAt()
                ))
                .toList();

        return new ReportDetailDto(
                r.getId(),
                r.getComplaintId(),
                r.getRoadName(),
                r.getArea(),
                r.getCity(),
                r.getLatitude(),
                r.getLongitude(),
                r.getSeverity(),
                r.getAiSeverityEstimate(),
                r.isAiDetected(),
                r.getPotholeCount(),
                r.getConfidenceScore(),
                r.getDescription(),
                r.getStatus(),
                r.getUser().getFullName(),
                r.getUser().getEmail(),
                img != null ? img.getOriginalImageUrl() : null,
                img != null ? img.getProcessedImageUrl() : null,
                history,
                remarks,
                r.getCreatedAt(),
                r.getUpdatedAt()
        );
    }
}
