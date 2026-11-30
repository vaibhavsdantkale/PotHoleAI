package com.potholeai.controller;

import com.potholeai.dto.ReportDtos.*;
import com.potholeai.entity.ComplaintStatus;
import com.potholeai.entity.Severity;
import com.potholeai.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final ReportService reportService;

    public AdminController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsDto> getStats() {
        return ResponseEntity.ok(reportService.getAdminStats());
    }

    @GetMapping("/analytics")
    public ResponseEntity<AnalyticsDto> getAnalytics() {
        return ResponseEntity.ok(reportService.getAnalytics());
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportSummaryDto>> getAllReports(
            @RequestParam(required = false) String complaintId,
            @RequestParam(required = false) Severity severity,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) String area
    ) {
        return ResponseEntity.ok(reportService.searchAdminReports(complaintId, severity, status, area));
    }

    @GetMapping("/reports/{complaintId}")
    public ResponseEntity<ReportDetailDto> getReportById(@PathVariable String complaintId) {
        return ResponseEntity.ok(reportService.getAdminReport(complaintId));
    }

    @PatchMapping("/reports/{complaintId}/status")
    public ResponseEntity<ReportDetailDto> updateStatus(
            @PathVariable String complaintId,
            @Valid @RequestBody UpdateStatusRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(reportService.updateStatus(complaintId, request, authentication.getName()));
    }

    @PostMapping("/reports/{complaintId}/remarks")
    public ResponseEntity<ReportDetailDto> addRemark(
            @PathVariable String complaintId,
            @Valid @RequestBody AddRemarkRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(reportService.addRemark(complaintId, request, authentication.getName()));
    }
}
