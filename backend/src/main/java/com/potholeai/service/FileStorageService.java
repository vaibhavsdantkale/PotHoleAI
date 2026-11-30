package com.potholeai.service;

import com.potholeai.exception.ApiException;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Base64;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/jpg", "image/png"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png");

    private final Path uploadRoot;

    public FileStorageService(@Value("${potholeai.storage.upload-dir}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(uploadRoot.resolve("originals"));
            Files.createDirectories(uploadRoot.resolve("processed"));
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize upload directories", ex);
        }
    }

    public void validateImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Image file is required");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPG, JPEG, and PNG images are allowed");
        }
        String originalName = file.getOriginalFilename();
        if (originalName != null && originalName.contains(".")) {
            String ext = originalName.substring(originalName.lastIndexOf('.') + 1).toLowerCase();
            if (!ALLOWED_EXTENSIONS.contains(ext)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid image file extension");
            }
        }
    }

    public String saveOriginalImage(MultipartFile file) {
        validateImage(file);
        String ext = getExtension(file.getOriginalFilename(), file.getContentType());
        String filename = UUID.randomUUID() + "." + ext;
        Path target = uploadRoot.resolve("originals").resolve(filename).normalize();
        if (!target.startsWith(uploadRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid file path");
        }
        try {
            Files.write(target, file.getBytes());
            return "/uploads/originals/" + filename;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded image");
        }
    }

    public String saveProcessedBase64Image(String base64Image) {
        if (base64Image == null || base64Image.isBlank()) {
            return null;
        }
        try {
            String clean = base64Image.contains(",")
                    ? base64Image.substring(base64Image.indexOf(',') + 1)
                    : base64Image;
            byte[] decoded = Base64.getDecoder().decode(clean);
            String filename = "ai-" + UUID.randomUUID() + ".jpg";
            Path target = uploadRoot.resolve("processed").resolve(filename).normalize();
            Files.write(target, decoded);
            return "/uploads/processed/" + filename;
        } catch (Exception ex) {
            return null;
        }
    }

    private String getExtension(String filename, String contentType) {
        if (filename != null && filename.contains(".")) {
            String ext = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
            if (ALLOWED_EXTENSIONS.contains(ext)) {
                return ext;
            }
        }
        return "image/png".equalsIgnoreCase(contentType) ? "png" : "jpg";
    }
}
