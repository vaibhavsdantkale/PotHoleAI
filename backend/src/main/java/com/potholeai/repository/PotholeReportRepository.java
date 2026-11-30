package com.potholeai.repository;

import com.potholeai.model.PotholeReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PotholeReportRepository extends JpaRepository<PotholeReport, Long> {
    List<PotholeReport> findByUserId(Long userId);
    List<PotholeReport> findByStatus(com.potholeai.model.ReportStatus status);
    // Additional query methods as needed
}
