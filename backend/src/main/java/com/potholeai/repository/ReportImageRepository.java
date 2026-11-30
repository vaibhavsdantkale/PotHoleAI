package com.potholeai.repository;

import com.potholeai.model.ReportImage;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportImageRepository extends JpaRepository<ReportImage, Long> {
    // custom queries if needed
}
