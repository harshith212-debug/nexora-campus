package com.edusphere.repository;

import com.edusphere.model.FocusSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FocusSessionRepository extends JpaRepository<FocusSession, Long> {
    List<FocusSession> findByUserIdOrderByCompletedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
