package com.edusphere.controller;

import com.edusphere.service.StorageService;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final StorageService storageService;

    public FileController(StorageService storageService) {
        this.storageService = storageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file) throws IOException {
        Long uid = SecurityUtils.currentUserId();
        return ResponseEntity.ok(storageService.store(uid, file));
    }

    @GetMapping("/{userId}/{fileId}")
    public ResponseEntity<Resource> download(@PathVariable Long userId, @PathVariable String fileId) throws IOException {
        Long currentUid = SecurityUtils.currentUserId();
        if (!currentUid.equals(userId)) {
            return ResponseEntity.status(403).build();
        }
        Path path = storageService.resolve(userId, fileId);
        if (path == null) {
            return ResponseEntity.notFound().build();
        }
        String contentType = Files.probeContentType(path);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : "application/octet-stream"))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + path.getFileName().toString() + "\"")
                .body(new FileSystemResource(path));
    }
}
