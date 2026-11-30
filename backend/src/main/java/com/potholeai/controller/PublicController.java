package com.potholeai.controller;

import com.potholeai.dto.ReportDtos.PublicStatsDto;
import com.potholeai.dto.ReportDtos.ReportSummaryDto;
import com.potholeai.entity.ComplaintStatus;
import com.potholeai.entity.Severity;
import com.potholeai.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final ReportService reportService;

    public PublicController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportSummaryDto>> getPublicReports(
            @RequestParam(required = false) Severity severity,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) Integer limit
    ) {
        return ResponseEntity.ok(reportService.getPublicReports(severity, status, limit));
    }

    @GetMapping("/stats")
    public ResponseEntity<PublicStatsDto> getPublicStats() {
        return ResponseEntity.ok(reportService.getPublicStats());
    }
}
