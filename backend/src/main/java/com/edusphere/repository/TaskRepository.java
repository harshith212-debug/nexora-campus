package com.edusphere.repository;

import com.edusphere.model.TaskItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<TaskItem, Long> {
    List<TaskItem> findByUserIdOrderByDueDateAscCreatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
