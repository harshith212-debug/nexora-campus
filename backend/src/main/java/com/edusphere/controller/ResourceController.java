package com.edusphere.controller;

import com.edusphere.model.ResourceItem;
import com.edusphere.repository.ResourceItemRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceItemRepository repo;

    public ResourceController(ResourceItemRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<ResourceItem> list() {
        return repo.findByUserIdOrUserIdIsNullOrderByOfficialDescIdDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public ResourceItem create(@RequestBody ResourceItem item) {
        item.setId(null);
        item.setUserId(SecurityUtils.currentUserId());
        item.setOfficial(false);
        return repo.save(item);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ResourceItem> update(@PathVariable Long id, @RequestBody ResourceItem updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(r -> r.getUserId() == null || r.getUserId().equals(uid))
                .map(r -> {
                    r.setBookmarked(updated.isBookmarked());
                    if (r.getUserId() != null) {
                        r.setTitle(updated.getTitle());
                        r.setCategory(updated.getCategory());
                        r.setUniversity(updated.getUniversity());
                        r.setBranch(updated.getBranch());
                        r.setSemester(updated.getSemester());
                        r.setSubject(updated.getSubject());
                        r.setUnit(updated.getUnit());
                        r.setUrl(updated.getUrl());
                        r.setDescription(updated.getDescription());
                    }
                    return ResponseEntity.ok(repo.save(r));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(r -> r.getUserId() != null && r.getUserId().equals(uid))
                .map(r -> {
                    repo.delete(r);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
