package com.edusphere.controller;

import com.edusphere.model.*;
import com.edusphere.repository.*;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepo;
    private final TaskRepository taskRepo;
    private final AcademicEventRepository eventRepo;
    private final NoteRepository noteRepo;
    private final CodeProjectRepository codeRepo;
    private final SubjectRecordRepository subjectRepo;
    private final FocusSessionRepository focusRepo;

    public DashboardController(
            UserRepository userRepo, TaskRepository taskRepo, AcademicEventRepository eventRepo,
            NoteRepository noteRepo, CodeProjectRepository codeRepo, SubjectRecordRepository subjectRepo,
            FocusSessionRepository focusRepo) {
        this.userRepo = userRepo;
        this.taskRepo = taskRepo;
        this.eventRepo = eventRepo;
        this.noteRepo = noteRepo;
        this.codeRepo = codeRepo;
        this.subjectRepo = subjectRepo;
        this.focusRepo = focusRepo;
    }

    @GetMapping
    public Map<String, Object> getDashboard() {
        Long uid = SecurityUtils.currentUserId();
        User user = userRepo.findById(uid).orElseThrow();
        LocalDate today = LocalDate.now();

        List<TaskItem> allTasks = taskRepo.findByUserIdOrderByDueDateAscCreatedAtDesc(uid);
        List<TaskItem> todaysTasks = allTasks.stream()
                .filter(t -> !"DONE".equals(t.getStatus()))
                .filter(t -> t.getDueDate() == null || !t.getDueDate().isAfter(today.plusDays(1)))
                .limit(6)
                .toList();

        List<TaskItem> assignmentDeadlines = allTasks.stream()
                .filter(t -> !"DONE".equals(t.getStatus()) && "Assignment".equalsIgnoreCase(t.getCategory()))
                .limit(5)
                .toList();

        List<AcademicEvent> events = eventRepo.findByUserIdOrderByEventDateAscStartTimeAsc(uid);
        List<AcademicEvent> upcomingExams = events.stream()
                .filter(e -> "EXAM".equalsIgnoreCase(e.getEventType()) && e.getEventDate() != null && !e.getEventDate().isBefore(today))
                .limit(5)
                .toList();

        List<Note> recentNotes = noteRepo.findByUserIdOrderByUpdatedAtDesc(uid).stream().limit(4).toList();
        List<CodeProject> recentCode = codeRepo.findByUserIdOrderByUpdatedAtDesc(uid).stream().limit(4).toList();
        List<SubjectRecord> subjects = subjectRepo.findByUserIdOrderBySemesterAscCodeAsc(uid);
        List<FocusSession> sessions = focusRepo.findByUserIdOrderByCompletedAtDesc(uid);

        int todayMinutes = sessions.stream()
                .filter(s -> s.getCompletedAt().atZone(ZoneId.systemDefault()).toLocalDate().equals(today))
                .mapToInt(FocusSession::getDurationMinutes)
                .sum();

        Map<LocalDate, Integer> dailyMap = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            dailyMap.put(today.minusDays(i), 0);
        }
        for (FocusSession s : sessions) {
            LocalDate d = s.getCompletedAt().atZone(ZoneId.systemDefault()).toLocalDate();
            if (dailyMap.containsKey(d)) {
                dailyMap.put(d, dailyMap.get(d) + s.getDurationMinutes());
            }
        }
        List<Map<String, Object>> weeklyActivity = dailyMap.entrySet().stream()
                .map(e -> Map.<String, Object>of(
                        "day", e.getKey().getDayOfWeek().toString().substring(0, 3),
                        "date", e.getKey().toString(),
                        "minutes", e.getValue()
                ))
                .toList();

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("todaysTasks", todaysTasks);
        res.put("assignmentDeadlines", assignmentDeadlines);
        res.put("upcomingExams", upcomingExams);
        res.put("upcomingEvents", events.stream().filter(e -> e.getEventDate() != null && !e.getEventDate().isBefore(today)).limit(8).toList());
        res.put("recentNotes", recentNotes);
        res.put("recentCodeProjects", recentCode);
        res.put("subjects", subjects);
        res.put("dailyGoalMinutes", user.getDailyGoalMinutes());
        res.put("todayStudyMinutes", todayMinutes);
        res.put("weeklyActivity", weeklyActivity);
        return res;
    }
}
