package com.potholeai.controller;

import com.potholeai.dto.ReportDtos.AiDetectionResultDto;
import com.potholeai.dto.ReportDtos.ReportDetailDto;
import com.potholeai.dto.ReportDtos.ReportSummaryDto;
import com.potholeai.entity.Severity;
import com.potholeai.service.AiIntegrationService;
import com.potholeai.service.FileStorageService;
import com.potholeai.service.ReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;
    private final AiIntegrationService aiIntegrationService;
    private final FileStorageService fileStorageService;

    public ReportController(
            ReportService reportService,
            AiIntegrationService aiIntegrationService,
            FileStorageService fileStorageService
    ) {
        this.reportService = reportService;
        this.aiIntegrationService = aiIntegrationService;
        this.fileStorageService = fileStorageService;
    }

    @PostMapping(value = "/analyze", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AiDetectionResultDto> analyzeImage(@RequestParam("image") MultipartFile image) {
        fileStorageService.validateImage(image);
        return ResponseEntity.ok(aiIntegrationService.detectPotholes(image));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ReportDetailDto> createReport(
            Authentication authentication,
            @RequestParam("image") MultipartFile image,
            @RequestParam("roadName") String roadName,
            @RequestParam("area") String area,
            @RequestParam(value = "city", defaultValue = "Kalaburagi") String city,
            @RequestParam("latitude") Double latitude,
            @RequestParam("longitude") Double longitude,
            @RequestParam("severity") Severity severity,
            @RequestParam(value = "description", required = false) String description
    ) {
        ReportDetailDto created = reportService.createReport(
                authentication.getName(),
                image,
                roadName,
                area,
                city,
                latitude,
                longitude,
                severity,
                description
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/my")
    public ResponseEntity<List<ReportSummaryDto>> getMyReports(Authentication authentication) {
        return ResponseEntity.ok(reportService.getMyReports(authentication.getName()));
    }

    @GetMapping("/{complaintId}")
    public ResponseEntity<ReportDetailDto> getReportById(
            Authentication authentication,
            @PathVariable String complaintId
    ) {
        return ResponseEntity.ok(reportService.getCitizenReport(complaintId, authentication.getName()));
    }
}
