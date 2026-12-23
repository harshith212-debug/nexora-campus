package com.edusphere.controller;

import com.edusphere.config.JwtService;
import com.edusphere.model.User;
import com.edusphere.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UserRepository userRepo;
    private final NoteRepository noteRepo;
    private final TaskRepository taskRepo;
    private final AcademicEventRepository eventRepo;
    private final MindMapRepository mindMapRepo;
    private final StudyPlanRepository studyPlanRepo;
    private final SubjectRecordRepository subjectRepo;
    private final CodeProjectRepository codeRepo;
    private final FlashcardDeckRepository flashcardRepo;
    private final QuizRepository quizRepo;
    private final ProjectWorkspaceRepository projectRepo;
    private final ResourceItemRepository resourceRepo;
    private final FocusSessionRepository focusRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(
            UserRepository userRepo, NoteRepository noteRepo, TaskRepository taskRepo,
            AcademicEventRepository eventRepo, MindMapRepository mindMapRepo, StudyPlanRepository studyPlanRepo,
            SubjectRecordRepository subjectRepo, CodeProjectRepository codeRepo, FlashcardDeckRepository flashcardRepo,
            QuizRepository quizRepo, ProjectWorkspaceRepository projectRepo, ResourceItemRepository resourceRepo,
            FocusSessionRepository focusRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.noteRepo = noteRepo;
        this.taskRepo = taskRepo;
        this.eventRepo = eventRepo;
        this.mindMapRepo = mindMapRepo;
        this.studyPlanRepo = studyPlanRepo;
        this.subjectRepo = subjectRepo;
        this.codeRepo = codeRepo;
        this.flashcardRepo = flashcardRepo;
        this.quizRepo = quizRepo;
        this.projectRepo = projectRepo;
        this.resourceRepo = resourceRepo;
        this.focusRepo = focusRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "EduSphere Backend");
    }

    @PostMapping("/auth/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "").trim();
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        if (name.isBlank() || email.isBlank() || password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid name, email, and password (6+ chars) are required."));
        }
        if (userRepo.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("error", "An account with this email already exists."));
        }
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        if (body.containsKey("university")) user.setUniversity(body.get("university"));
        if (body.containsKey("degree")) user.setDegree(body.get("degree"));
        if (body.containsKey("branch")) user.setBranch(body.get("branch"));
        if (body.containsKey("semester")) user.setSemester(body.get("semester"));
        user = userRepo.save(user);

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitizeUser(user)));
    }

    @PostMapping("/auth/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        String password = body.getOrDefault("password", "");
        Optional<User> opt = userRepo.findByEmail(email);
        if (opt.isEmpty() || !passwordEncoder.matches(password, opt.get().getPasswordHash())) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password."));
        }
        User user = opt.get();
        String token = jwtService.generateToken(user.getId(), user.getEmail());
        return ResponseEntity.ok(Map.of("token", token, "user", sanitizeUser(user)));
    }

    @PostMapping("/auth/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        Optional<User> opt = userRepo.findByEmail(email);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "If that email exists, a recovery token has been generated."));
        }
        User user = opt.get();
        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        user.setResetToken(token);
        userRepo.save(user);
        return ResponseEntity.ok(Map.of(
                "message", "Recovery token generated.",
                "demoResetToken", token
        ));
    }

    @PostMapping("/auth/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> body) {
        String token = body.getOrDefault("token", "").trim();
        String newPassword = body.getOrDefault("newPassword", "");
        if (token.isBlank() || newPassword.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid token and new password (6+ chars) required."));
        }
        Optional<User> opt = userRepo.findByResetToken(token);
        if (opt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid or expired recovery token."));
        }
        User user = opt.get();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        userRepo.save(user);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully."));
    }

    @GetMapping("/auth/me")
    public ResponseEntity<?> me() {
        Long uid = SecurityUtils.currentUserId();
        return userRepo.findById(uid)
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(sanitizeUser(u)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/auth/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> body) {
        Long uid = SecurityUtils.currentUserId();
        User user = userRepo.findById(uid).orElseThrow();
        if (body.containsKey("name")) user.setName(String.valueOf(body.get("name")));
        if (body.containsKey("university")) user.setUniversity(String.valueOf(body.get("university")));
        if (body.containsKey("degree")) user.setDegree(String.valueOf(body.get("degree")));
        if (body.containsKey("branch")) user.setBranch(String.valueOf(body.get("branch")));
        if (body.containsKey("semester")) user.setSemester(String.valueOf(body.get("semester")));
        if (body.containsKey("fontSize")) user.setFontSize(String.valueOf(body.get("fontSize")));
        if (body.containsKey("language")) user.setLanguage(String.valueOf(body.get("language")));
        if (body.containsKey("theme")) user.setTheme(String.valueOf(body.get("theme")));
        if (body.containsKey("aiEnabled")) user.setAiEnabled(Boolean.parseBoolean(String.valueOf(body.get("aiEnabled"))));
        if (body.containsKey("dailyGoalMinutes")) user.setDailyGoalMinutes(Integer.parseInt(String.valueOf(body.get("dailyGoalMinutes"))));
        if (body.containsKey("minAttendancePct")) user.setMinAttendancePct(Double.parseDouble(String.valueOf(body.get("minAttendancePct"))));
        if (body.containsKey("gradingScaleJson")) user.setGradingScaleJson(String.valueOf(body.get("gradingScaleJson")));
        if (body.containsKey("dashboardWidgetsJson")) user.setDashboardWidgetsJson(String.valueOf(body.get("dashboardWidgetsJson")));
        user = userRepo.save(user);
        return ResponseEntity.ok(sanitizeUser(user));
    }

    @GetMapping("/auth/export")
    public ResponseEntity<?> exportData() {
        Long uid = SecurityUtils.currentUserId();
        Map<String, Object> dump = new LinkedHashMap<>();
        dump.put("user", sanitizeUser(userRepo.findById(uid).orElseThrow()));
        dump.put("notes", noteRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("tasks", taskRepo.findByUserIdOrderByDueDateAscCreatedAtDesc(uid));
        dump.put("events", eventRepo.findByUserIdOrderByEventDateAscStartTimeAsc(uid));
        dump.put("mindMaps", mindMapRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("studyPlans", studyPlanRepo.findByUserIdOrderByExamDateAsc(uid));
        dump.put("subjects", subjectRepo.findByUserIdOrderBySemesterAscCodeAsc(uid));
        dump.put("codeProjects", codeRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("flashcards", flashcardRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("quizzes", quizRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("projects", projectRepo.findByUserIdOrderByUpdatedAtDesc(uid));
        dump.put("focusSessions", focusRepo.findByUserIdOrderByCompletedAtDesc(uid));
        return ResponseEntity.ok(dump);
    }

    @DeleteMapping("/auth/account")
    @Transactional
    public ResponseEntity<?> deleteAccount() {
        Long uid = SecurityUtils.currentUserId();
        noteRepo.deleteByUserId(uid);
        taskRepo.deleteByUserId(uid);
        eventRepo.deleteByUserId(uid);
        mindMapRepo.deleteByUserId(uid);
        studyPlanRepo.deleteByUserId(uid);
        subjectRepo.deleteByUserId(uid);
        codeRepo.deleteByUserId(uid);
        flashcardRepo.deleteByUserId(uid);
        quizRepo.deleteByUserId(uid);
        projectRepo.deleteByUserId(uid);
        resourceRepo.deleteByUserId(uid);
        focusRepo.deleteByUserId(uid);
        userRepo.deleteById(uid);
        return ResponseEntity.ok(Map.of("message", "Account and all associated data deleted."));
    }

    public static Map<String, Object> sanitizeUser(User u) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", u.getId());
        map.put("name", u.getName());
        map.put("email", u.getEmail());
        map.put("university", u.getUniversity());
        map.put("degree", u.getDegree());
        map.put("branch", u.getBranch());
        map.put("semester", u.getSemester());
        map.put("fontSize", u.getFontSize());
        map.put("language", u.getLanguage());
        map.put("dailyGoalMinutes", u.getDailyGoalMinutes());
        map.put("theme", u.getTheme());
        map.put("aiEnabled", u.isAiEnabled());
        map.put("minAttendancePct", u.getMinAttendancePct());
        map.put("gradingScaleJson", u.getGradingScaleJson());
        map.put("dashboardWidgetsJson", u.getDashboardWidgetsJson());
        return map;
    }
}
