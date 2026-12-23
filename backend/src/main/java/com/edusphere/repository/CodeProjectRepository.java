package com.edusphere.repository;

import com.edusphere.model.CodeProject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CodeProjectRepository extends JpaRepository<CodeProject, Long> {
    List<CodeProject> findByUserIdOrderByUpdatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
