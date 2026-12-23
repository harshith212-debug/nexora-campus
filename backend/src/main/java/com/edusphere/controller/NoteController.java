package com.edusphere.controller;

import com.edusphere.model.Note;
import com.edusphere.repository.NoteRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteRepository repo;

    public NoteController(NoteRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<Note> list(@RequestParam(required = false) String q, @RequestParam(required = false) String subject) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findByUserIdOrderByUpdatedAtDesc(uid).stream()
                .filter(n -> subject == null || subject.isBlank() || subject.equalsIgnoreCase("All") || subject.equalsIgnoreCase(n.getSubject()))
                .filter(n -> q == null || q.isBlank()
                        || n.getTitle().toLowerCase().contains(q.toLowerCase())
                        || n.getContent().toLowerCase().contains(q.toLowerCase())
                        || n.getSubject().toLowerCase().contains(q.toLowerCase()))
                .toList();
    }

    @PostMapping
    public Note create(@RequestBody Note note) {
        note.setId(null);
        note.setUserId(SecurityUtils.currentUserId());
        note.setCreatedAt(Instant.now());
        note.setUpdatedAt(Instant.now());
        return repo.save(note);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> update(@PathVariable Long id, @RequestBody Note updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(n -> n.getUserId().equals(uid))
                .map(n -> {
                    n.setTitle(updated.getTitle());
                    n.setSubject(updated.getSubject());
                    n.setSemester(updated.getSemester());
                    n.setUnit(updated.getUnit());
                    n.setContent(updated.getContent());
                    n.setTags(updated.getTags());
                    n.setBookmarked(updated.isBookmarked());
                    n.setAiGenerated(updated.isAiGenerated());
                    n.setHighlightsJson(updated.getHighlightsJson());
                    n.setAttachmentsJson(updated.getAttachmentsJson());
                    n.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(n));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(n -> n.getUserId().equals(uid))
                .map(n -> {
                    repo.delete(n);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
