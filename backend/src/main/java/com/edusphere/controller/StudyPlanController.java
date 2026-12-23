package com.edusphere.controller;

import com.edusphere.model.StudyPlan;
import com.edusphere.repository.StudyPlanRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/study-plans")
public class StudyPlanController {

    private final StudyPlanRepository repo;

    public StudyPlanController(StudyPlanRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<StudyPlan> list() {
        return repo.findByUserIdOrderByExamDateAsc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public StudyPlan create(@RequestBody StudyPlan plan) {
        plan.setId(null);
        plan.setUserId(SecurityUtils.currentUserId());
        plan.setUpdatedAt(Instant.now());
        return repo.save(plan);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudyPlan> update(@PathVariable Long id, @RequestBody StudyPlan updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(p -> p.getUserId().equals(uid))
                .map(p -> {
                    p.setTitle(updated.getTitle());
                    p.setSubject(updated.getSubject());
                    p.setExamDate(updated.getExamDate());
                    p.setDailyHours(updated.getDailyHours());
                    p.setTopicsJson(updated.getTopicsJson());
                    p.setScheduleJson(updated.getScheduleJson());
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
