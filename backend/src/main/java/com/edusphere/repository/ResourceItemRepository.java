package com.edusphere.repository;

import com.edusphere.model.ResourceItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResourceItemRepository extends JpaRepository<ResourceItem, Long> {
    List<ResourceItem> findByUserIdOrUserIdIsNullOrderByOfficialDescIdDesc(Long userId);
    void deleteByUserId(Long userId);
}
