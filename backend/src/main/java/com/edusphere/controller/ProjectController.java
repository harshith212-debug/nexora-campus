package com.edusphere.controller;

import com.edusphere.model.ProjectWorkspace;
import com.edusphere.repository.ProjectWorkspaceRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectWorkspaceRepository repo;

    public ProjectController(ProjectWorkspaceRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<ProjectWorkspace> list() {
        return repo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public ProjectWorkspace create(@RequestBody ProjectWorkspace project) {
        project.setId(null);
        project.setUserId(SecurityUtils.currentUserId());
        project.setUpdatedAt(Instant.now());
        return repo.save(project);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectWorkspace> update(@PathVariable Long id, @RequestBody ProjectWorkspace updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(p -> p.getUserId().equals(uid))
                .map(p -> {
                    p.setTitle(updated.getTitle());
                    p.setDescription(updated.getDescription());
                    p.setProjectType(updated.getProjectType());
                    p.setRepoUrl(updated.getRepoUrl());
                    p.setMilestonesJson(updated.getMilestonesJson());
                    p.setTasksJson(updated.getTasksJson());
                    p.setNotes(updated.getNotes());
                    p.setFilesJson(updated.getFilesJson());
                    p.setMembersJson(updated.getMembersJson());
                    p.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(p));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(p -> p.getUserId().equals(uid))
                .map(p -> {
                    repo.delete(p);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
