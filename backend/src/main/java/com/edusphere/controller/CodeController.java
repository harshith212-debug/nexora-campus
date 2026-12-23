package com.edusphere.controller;

import com.edusphere.model.CodeProject;
import com.edusphere.repository.CodeProjectRepository;
import com.edusphere.service.CodeExecutionService;
import com.edusphere.service.SqlSandboxService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/code")
public class CodeController {

    private final CodeProjectRepository repo;
    private final CodeExecutionService executionService;
    private final SqlSandboxService sqlSandboxService;

    public record RunRequest(String language, List<CodeExecutionService.CodeFile> files, String stdin) {}
    public record SqlRequest(String sql) {}

    public CodeController(CodeProjectRepository repo, CodeExecutionService executionService, SqlSandboxService sqlSandboxService) {
        this.repo = repo;
        this.executionService = executionService;
        this.sqlSandboxService = sqlSandboxService;
    }

    @GetMapping("/projects")
    public List<CodeProject> list() {
        return repo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping("/projects")
    public CodeProject create(@RequestBody CodeProject project) {
        project.setId(null);
        project.setUserId(SecurityUtils.currentUserId());
        project.setCreatedAt(Instant.now());
        project.setUpdatedAt(Instant.now());
        return repo.save(project);
    }

    @PutMapping("/projects/{id}")
    public ResponseEntity<CodeProject> update(@PathVariable Long id, @RequestBody CodeProject updated) {
        Long uid = SecurityUtils.currentUserId();
        return repo.findById(id)
                .filter(p -> p.getUserId().equals(uid))
                .map(p -> {
                    p.setTitle(updated.getTitle());
                    p.setLanguage(updated.getLanguage());
                    p.setFilesJson(updated.getFilesJson());
                    p.setStdin(updated.getStdin());
                    p.setLastOutput(updated.getLastOutput());
                    p.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(repo.save(p));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/projects/{id}")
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

    @PostMapping("/run")
    public CodeExecutionService.ExecutionResult run(@RequestBody RunRequest request) {
        return executionService.execute(request.language(), request.files(), request.stdin());
    }

    @PostMapping("/sql")
    public SqlSandboxService.SqlResult runSql(@RequestBody SqlRequest request) {
        return sqlSandboxService.execute(request.sql());
    }
}
