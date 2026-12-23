package com.edusphere.repository;

import com.edusphere.model.AcademicEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AcademicEventRepository extends JpaRepository<AcademicEvent, Long> {
    List<AcademicEvent> findByUserIdOrderByEventDateAscStartTimeAsc(Long userId);
    void deleteByUserId(Long userId);
}
