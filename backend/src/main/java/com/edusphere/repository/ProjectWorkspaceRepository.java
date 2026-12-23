package com.edusphere.repository;

import com.edusphere.model.ProjectWorkspace;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectWorkspaceRepository extends JpaRepository<ProjectWorkspace, Long> {
    List<ProjectWorkspace> findByUserIdOrderByUpdatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
