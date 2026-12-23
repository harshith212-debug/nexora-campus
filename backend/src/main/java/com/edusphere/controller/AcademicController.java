package com.edusphere.controller;

import com.edusphere.model.SubjectRecord;
import com.edusphere.repository.SubjectRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/academics/subjects")
public class AcademicController {

    private final SubjectRecordRepository repo;

    public AcademicController(SubjectRecordRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<SubjectRecord> list() {
        return repo.findByUserIdOrderBySemesterAscCodeAsc(SecurityUtils.currentUserId());
    }

    @PostMapping
    public SubjectRecord create(@RequestBody SubjectRecord subject) {
        subject.setId(null);
        subject.setUserId(SecurityUtils.currentUserId());
        return repo.save(subject);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SubjectRecord> update(@PathVariable Long id, @RequestBody SubjectRecord updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(s -> s.getUserId().equals(uid))
                .map(s -> {
                    s.setCode(updated.getCode());
                    s.setName(updated.getName());
                    s.setSemester(updated.getSemester());
                    s.setCredits(updated.getCredits());
                    s.setAttendedClasses(updated.getAttendedClasses());
                    s.setTotalClasses(updated.getTotalClasses());
                    s.setInternalMarks(updated.getInternalMarks());
                    s.setMaxInternalMarks(updated.getMaxInternalMarks());
                    s.setExamMarks(updated.getExamMarks());
                    s.setMaxExamMarks(updated.getMaxExamMarks());
                    s.setTimetableSlot(updated.getTimetableSlot());
                    return ResponseEntity.ok(repo.save(s));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(s -> s.getUserId().equals(uid))
                .map(s -> {
                    repo.delete(s);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
