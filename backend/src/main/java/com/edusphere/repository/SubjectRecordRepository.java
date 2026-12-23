package com.edusphere.repository;

import com.edusphere.model.SubjectRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubjectRecordRepository extends JpaRepository<SubjectRecord, Long> {
    List<SubjectRecord> findByUserIdOrderBySemesterAscCodeAsc(Long userId);
    void deleteByUserId(Long userId);
}
