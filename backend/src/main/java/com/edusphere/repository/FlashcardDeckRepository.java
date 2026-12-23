package com.edusphere.repository;

import com.edusphere.model.FlashcardDeck;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FlashcardDeckRepository extends JpaRepository<FlashcardDeck, Long> {
    List<FlashcardDeck> findByUserIdOrderByUpdatedAtDesc(Long userId);
    void deleteByUserId(Long userId);
}
