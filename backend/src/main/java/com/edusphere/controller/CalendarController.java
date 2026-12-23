package com.edusphere.controller;

import com.edusphere.model.AcademicEvent;
import com.edusphere.repository.AcademicEventRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final AcademicEventRepository repo;

    public CalendarController(AcademicEventRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<AcademicEvent> list() {
        return repo.findByUserIdOrderByEventDateAscStartTimeAsc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public AcademicEvent create(@RequestBody AcademicEvent event) {
        event.setId(null);
        event.setUserId(SecurityUtils.currentUserId());
        return repo.save(event);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AcademicEvent> update(@PathVariable Long id, @RequestBody AcademicEvent updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(e -> e.getUserId().equals(uid))
                .map(e -> {
                    e.setTitle(updated.getTitle());
                    e.setEventType(updated.getEventType());
                    e.setSubject(updated.getSubject());
                    e.setEventDate(updated.getEventDate());
                    e.setStartTime(updated.getStartTime());
                    e.setEndTime(updated.getEndTime());
                    e.setLocation(updated.getLocation());
                    e.setNotes(updated.getNotes());
                    return ResponseEntity.ok(repo.save(e));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(e -> e.getUserId().equals(uid))
                .map(e -> {
                    repo.delete(e);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
