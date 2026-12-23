package com.edusphere.repository;

import com.edusphere.model.StudyPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudyPlanRepository extends JpaRepository<StudyPlan, Long> {
    List<StudyPlan> findByUserIdOrderByExamDateAsc(Long userId);
    void deleteByUserId(Long userId);
}
