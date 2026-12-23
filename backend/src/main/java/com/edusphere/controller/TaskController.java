package com.edusphere.controller;

import com.edusphere.model.TaskItem;
import com.edusphere.repository.TaskRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository repo;

    public TaskController(TaskRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<TaskItem> list() {
        return repo.findByUserIdOrderByDueDateAscCreatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public TaskItem create(@RequestBody TaskItem task) {
        task.setId(null);
        task.setUserId(SecurityUtils.currentUserId());
        task.setCreatedAt(Instant.now());
        if ("DONE".equals(task.getStatus())) {
            task.setCompletedAt(Instant.now());
        }
        return repo.save(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskItem> update(@PathVariable Long id, @RequestBody TaskItem updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(t -> t.getUserId().equals(uid))
                .map(t -> {
                    t.setTitle(updated.getTitle());
                    t.setDescription(updated.getDescription());
                    t.setDueDate(updated.getDueDate());
                    t.setPriority(updated.getPriority());
                    t.setCategory(updated.getCategory());
                    t.setStatus(updated.getStatus());
                    t.setRecurring(updated.getRecurring());
                    t.setLabels(updated.getLabels());
                    if ("DONE".equals(updated.getStatus()) && t.getCompletedAt() == null) {
                        t.setCompletedAt(Instant.now());
                    } else if (!"DONE".equals(updated.getStatus())) {
                        t.setCompletedAt(null);
                    }
                    return ResponseEntity.ok(repo.save(t));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(t -> t.getUserId().equals(uid))
                .map(t -> {
                    repo.delete(t);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
