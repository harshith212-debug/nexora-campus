package com.edusphere.controller;

import com.edusphere.model.MindMap;
import com.edusphere.repository.MindMapRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/mindmaps")
public class MindMapController {

    private final MindMapRepository repo;

    public MindMapController(MindMapRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<MindMap> list() {
        return repo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public MindMap create(@RequestBody MindMap map) {
        map.setId(null);
        map.setUserId(SecurityUtils.currentUserId());
        map.setCreatedAt(Instant.now());
        map.setUpdatedAt(Instant.now());
        return repo.save(map);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MindMap> update(@PathVariable Long id, @RequestBody MindMap updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(m -> m.getUserId().equals(uid))
                .map(m -> {
                    m.setTitle(updated.getTitle());
                    m.setSubject(updated.getSubject());
                    m.setNodesJson(updated.getNodesJson());
                    m.setEdgesJson(updated.getEdgesJson());
                    m.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(m));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(m -> m.getUserId().equals(uid))
                .map(m -> {
                    repo.delete(m);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
