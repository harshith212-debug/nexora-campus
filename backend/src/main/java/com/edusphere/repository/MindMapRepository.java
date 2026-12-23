package com.edusphere.repository;

import com.edusphere.model.MindMap;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MindMapRepository extends JpaRepository<MindMap, Long> {
    List<MindMap> findByUserIdOrderByUpdatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
