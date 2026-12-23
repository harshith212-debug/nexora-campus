package com.edusphere.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.UUID;

@Service
public class StorageService {

    private final Path localDir;
    private final String mode;

    public record StoredFile(String fileId, String originalName, String contentType, long size, String url) {}

    public StorageService(
            @Value("${edusphere.storage.mode:local}") String mode,
            @Value("${edusphere.storage.local-dir:./data/uploads}") String localDir) {
        this.mode = mode;
        this.localDir = Paths.get(localDir).toAbsolutePath().normalize();
    }

    public StoredFile store(Long userId, MultipartFile file) throws IOException {
        Path userDir = localDir.resolve(String.valueOf(userId)).normalize();
        Files.createDirectories(userDir);
        String original = file.getOriginalFilename() == null ? "file" : Paths.get(file.getOriginalFilename()).getFileName().toString();
        String safeOriginal = original.replaceAll("[^a-zA-Z0-9._-]", "_");
        String fileId = UUID.randomUUID() + "_" + safeOriginal;
        Path target = userDir.resolve(fileId).normalize();
        if (!target.startsWith(userDir)) {
            throw new SecurityException("Invalid file path");
        }
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        return new StoredFile(fileId, original, file.getContentType(), file.getSize(), "/api/files/" + userId + "/" + fileId);
    }

    public Path resolve(Long userId, String fileId) {
        Path userDir = localDir.resolve(String.valueOf(userId)).normalize();
        Path target = userDir.resolve(fileId).normalize();
        if (!target.startsWith(userDir) || !Files.exists(target)) {
            return null;
        }
        return target;
    }

    public String getMode() {
        return mode;
    }
}
