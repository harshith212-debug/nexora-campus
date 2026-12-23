package com.edusphere.controller;

import com.edusphere.model.DocumentRecord;
import com.edusphere.repository.DocumentRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
public class DocumentRecordController {

    private final DocumentRecordRepository repo;

    public DocumentRecordController(DocumentRecordRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<DocumentRecord> list() {
        return repo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public DocumentRecord create(@RequestBody DocumentRecord doc) {
        doc.setId(null);
        doc.setUserId(SecurityUtils.currentUserId());
        doc.setUpdatedAt(Instant.now());
        return repo.save(doc);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DocumentRecord> update(@PathVariable Long id, @RequestBody DocumentRecord updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(d -> d.getUserId().equals(uid))
                .map(d -> {
                    d.setTitle(updated.getTitle());
                    d.setDocType(updated.getDocType());
                    d.setSubject(updated.getSubject());
                    d.setExperimentNo(updated.getExperimentNo());
                    d.setExperimentDate(updated.getExperimentDate());
                    d.setContentJson(updated.getContentJson());
                    d.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(d));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(d -> d.getUserId().equals(uid))
                .map(d -> {
                    repo.delete(d);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
