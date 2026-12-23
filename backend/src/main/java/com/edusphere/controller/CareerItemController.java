package com.edusphere.controller;

import com.edusphere.model.CareerItem;
import com.edusphere.repository.CareerItemRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/career")
public class CareerItemController {

    private final CareerItemRepository repo;

    public CareerItemController(CareerItemRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<CareerItem> list() {
        return repo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public CareerItem create(@RequestBody CareerItem item) {
        item.setId(null);
        item.setUserId(SecurityUtils.currentUserId());
        item.setUpdatedAt(Instant.now());
        return repo.save(item);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CareerItem> update(@PathVariable Long id, @RequestBody CareerItem updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(c -> c.getUserId().equals(uid))
                .map(c -> {
                    c.setTitle(updated.getTitle());
                    c.setItemType(updated.getItemType());
                    c.setOrganization(updated.getOrganization());
                    c.setStatus(updated.getStatus());
                    c.setDeadline(updated.getDeadline());
                    c.setOfficialUrl(updated.getOfficialUrl());
                    c.setDetails(updated.getDetails());
                    c.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(c));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(c -> c.getUserId().equals(uid))
                .map(c -> {
                    repo.delete(c);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
