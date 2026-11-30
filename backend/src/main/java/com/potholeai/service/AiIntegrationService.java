package com.potholeai.service;

import com.potholeai.dto.ReportDtos.AiDetectionResultDto;
import com.potholeai.entity.Severity;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Service
public class AiIntegrationService {

    private final RestTemplate restTemplate;
    private final String aiServiceUrl;

    public AiIntegrationService(
            RestTemplate restTemplate,
            @Value("${potholeai.ai.service-url}") String aiServiceUrl
    ) {
        this.restTemplate = restTemplate;
        this.aiServiceUrl = aiServiceUrl.replaceAll("/+$", "");
    }

    @SuppressWarnings("unchecked")
    public AiDetectionResultDto detectPotholes(MultipartFile image) {
        try {
            byte[] bytes = image.getBytes();
            String filename = image.getOriginalFilename() != null
                    ? image.getOriginalFilename()
                    : "road.jpg";

            ByteArrayResource resource = new ByteArrayResource(bytes) {
                @Override
                public String getFilename() {
                    return filename;
                }
            };

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", resource);

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(
                    aiServiceUrl + "/detect",
                    requestEntity,
                    Map.class
            );

            Map<String, Object> payload = response.getBody();
            if (payload == null || Boolean.FALSE.equals(payload.get("model_loaded"))) {
                String msg = payload != null && payload.get("message") != null
                        ? String.valueOf(payload.get("message"))
                        : "YOLO model weights are not configured on the AI service.";
                return new AiDetectionResultDto(false, 0, null, null, null, null, msg);
            }

            int count = payload.get("pothole_count") instanceof Number n ? n.intValue() : 0;
            Double confidence = payload.get("max_confidence") instanceof Number n ? n.doubleValue() : null;
            Severity estimatedSeverity = parseSeverity(payload.get("estimated_severity"));
            String processedBase64 = payload.get("processed_image_base64") != null
                    ? String.valueOf(payload.get("processed_image_base64"))
                    : null;

            return new AiDetectionResultDto(
                    true,
                    count,
                    confidence,
                    estimatedSeverity,
                    processedBase64,
                    null,
                    "AI detection completed"
            );
        } catch (Exception ex) {
            return new AiDetectionResultDto(
                    false,
                    0,
                    null,
                    null,
                    null,
                    null,
                    "AI detection service is currently unavailable. You may select severity manually and submit your report."
            );
        }
    }

    private Severity parseSeverity(Object raw) {
        if (raw == null) return null;
        try {
            return Severity.valueOf(String.valueOf(raw).trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
