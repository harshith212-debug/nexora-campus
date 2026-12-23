package com.edusphere.controller;

import com.edusphere.model.FocusSession;
import com.edusphere.repository.FocusSessionRepository;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/focus")
public class FocusController {

    private final FocusSessionRepository repo;

    public FocusController(FocusSessionRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<FocusSession> list() {
        return repo.findByUserIdOrderByCompletedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public FocusSession record(@RequestBody FocusSession session) {
        session.setId(null);
        session.setUserId(SecurityUtils.currentUserId());
        session.setCompletedAt(Instant.now());
        return repo.save(session);
    }
}
