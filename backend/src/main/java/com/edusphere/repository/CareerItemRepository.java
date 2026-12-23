package com.edusphere.repository;

import com.edusphere.model.CareerItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CareerItemRepository extends JpaRepository<CareerItem, Long> {
    List<CareerItem> findByUserIdOrderByUpdatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
