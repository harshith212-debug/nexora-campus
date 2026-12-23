package com.edusphere.controller;

import com.edusphere.model.FlashcardDeck;
import com.edusphere.model.Quiz;
import com.edusphere.repository.FlashcardDeckRepository;
import com.edusphere.repository.QuizRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api")
public class FlashcardQuizController {

    private final FlashcardDeckRepository deckRepo;
    private final QuizRepository quizRepo;

    public FlashcardQuizController(FlashcardDeckRepository deckRepo, QuizRepository quizRepo) {
        this.deckRepo = deckRepo;
        this.quizRepo = quizRepo;
    }

    @GetMapping("/flashcards")
    public List<FlashcardDeck> listDecks() {
        return deckRepo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping("/flashcards")
    public FlashcardDeck createDeck(@RequestBody FlashcardDeck deck) {
        deck.setId(null);
        deck.setUserId(SecurityUtils.currentUserId());
        deck.setUpdatedAt(Instant.now());
        return deckRepo.save(deck);
    }

    @PutMapping("/flashcards/{id}")
    public ResponseEntity<FlashcardDeck> updateDeck(@PathVariable Long id, @RequestBody FlashcardDeck updated) {
        Long uid = SecurityUtils.currentUserId();
        return deckRepo.findById(id)
                .filter(d -> d.getUserId().equals(uid))
                .map(d -> {
                    d.setTitle(updated.getTitle());
                    d.setSubject(updated.getSubject());
                    d.setCardsJson(updated.getCardsJson());
                    d.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(deckRepo.save(d));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/flashcards/{id}")
    public ResponseEntity<?> deleteDeck(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return deckRepo.findById(id)
                .filter(d -> d.getUserId().equals(uid))
                .map(d -> {
                    deckRepo.delete(d);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/quizzes")
    public List<Quiz> listQuizzes() {
        return quizRepo.findByUserIdOrderByUpdatedAtDesc(SecurityUtils.currentUserId());
    }

    @PostMapping("/quizzes")
    public Quiz createQuiz(@RequestBody Quiz quiz) {
        quiz.setId(null);
        quiz.setUserId(SecurityUtils.currentUserId());
        quiz.setUpdatedAt(Instant.now());
        return quizRepo.save(quiz);
    }

    @PutMapping("/quizzes/{id}")
    public ResponseEntity<Quiz> updateQuiz(@PathVariable Long id, @RequestBody Quiz updated) {
        Long uid = SecurityUtils.currentUserId();
        return quizRepo.findById(id)
                .filter(q -> q.getUserId().equals(uid))
                .map(q -> {
                    q.setTitle(updated.getTitle());
                    q.setSubject(updated.getSubject());
                    q.setQuestionsJson(updated.getQuestionsJson());
                    q.setBestScore(updated.getBestScore());
                    q.setAttempts(updated.getAttempts());
                    q.setUpdatedAt(Instant.now());
                    return ResponseEntity.ok(quizRepo.save(q));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/quizzes/{id}")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long id) {
        Long uid = SecurityUtils.currentUserId();
        return quizRepo.findById(id)
                .filter(q -> q.getUserId().equals(uid))
                .map(q -> {
                    quizRepo.delete(q);
                    return ResponseEntity.ok().build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
