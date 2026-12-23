package com.edusphere.config;

import com.edusphere.model.*;
import com.edusphere.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final ResourceItemRepository resourceRepo;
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
    private final FocusSessionRepository focusRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepo, ResourceItemRepository resourceRepo, NoteRepository noteRepo,
            TaskRepository taskRepo, AcademicEventRepository eventRepo, MindMapRepository mindMapRepo,
            StudyPlanRepository studyPlanRepo, SubjectRecordRepository subjectRepo, CodeProjectRepository codeRepo,
            FlashcardDeckRepository flashcardRepo, QuizRepository quizRepo, ProjectWorkspaceRepository projectRepo,
            FocusSessionRepository focusRepo, PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.resourceRepo = resourceRepo;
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
        this.focusRepo = focusRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (resourceRepo.count() == 0) {
            seedOfficialResources();
        }
        if (userRepo.findByEmail("demo@edusphere.edu").isEmpty()) {
            seedDemoStudent();
        }
    }

    private void seedOfficialResources() {
        List<ResourceItem> official = List.of(
                createOfficial("NPTEL (National Programme on Technology Enhanced Learning)", "Official Portal", "https://nptel.ac.in/", "IIT & IISc online courses, video lectures, and certification across engineering and science."),
                createOfficial("SWAYAM", "Official Portal", "https://swayam.gov.in/", "Government of India MOOC platform offering free university courses from Class 9 to Post-Graduation."),
                createOfficial("Virtual Labs (Ministry of Education)", "Official Portal", "https://www.vlab.co.in/", "Remote interactive science and engineering laboratory simulations."),
                createOfficial("National Digital Library of India (NDLI)", "Official Portal", "https://ndl.iitkgp.ac.in/", "Centralized digital repository of textbooks, papers, theses, and lecture notes."),
                createOfficial("AICTE India", "Official Portal", "https://www.aicte-india.org/", "All India Council for Technical Education portals, internships, and academic initiatives."),
                createOfficial("Skill India Digital", "Official Portal", "https://www.skillindiadigital.gov.in/", "Government of India platform for technical skills, courses, and certifications.")
        );
        resourceRepo.saveAll(official);
    }

    private ResourceItem createOfficial(String title, String category, String url, String desc) {
        ResourceItem r = new ResourceItem();
        r.setTitle(title);
        r.setCategory(category);
        r.setUrl(url);
        r.setDescription(desc);
        r.setOfficial(true);
        r.setUniversity("National / Verified");
        r.setBranch("All");
        r.setSemester("All");
        r.setSubject("General");
        return r;
    }

    private void seedDemoStudent() {
        User demo = new User();
        demo.setName("Aarav Sharma (Sample Profile)");
        demo.setEmail("demo@edusphere.edu");
        demo.setPasswordHash(passwordEncoder.encode("EduSphere@2026"));
        demo.setUniversity("National Institute of Technology");
        demo.setBranch("Computer Science & Engineering");
        demo.setSemester("Semester 4");
        demo.setDailyGoalMinutes(180);
        demo = userRepo.save(demo);
        Long uid = demo.getId();

        SubjectRecord s1 = new SubjectRecord();
        s1.setUserId(uid); s1.setCode("CS401"); s1.setName("Data Structures & Algorithms"); s1.setSemester("Semester 4");
        s1.setCredits(4); s1.setAttendedClasses(34); s1.setTotalClasses(40);
        s1.setInternalMarks(34); s1.setMaxInternalMarks(40); s1.setExamMarks(51); s1.setMaxExamMarks(60);
        s1.setTimetableSlot("Mon/Wed/Fri 09:00-10:00");

        SubjectRecord s2 = new SubjectRecord();
        s2.setUserId(uid); s2.setCode("CS402"); s2.setName("Operating Systems"); s2.setSemester("Semester 4");
        s2.setCredits(4); s2.setAttendedClasses(29); s2.setTotalClasses(38);
        s2.setInternalMarks(31); s2.setMaxInternalMarks(40); s2.setExamMarks(46); s2.setMaxExamMarks(60);
        s2.setTimetableSlot("Tue/Thu 10:00-11:30");

        SubjectRecord s3 = new SubjectRecord();
        s3.setUserId(uid); s3.setCode("CS403"); s3.setName("Database Management Systems"); s3.setSemester("Semester 4");
        s3.setCredits(3); s3.setAttendedClasses(26); s3.setTotalClasses(30);
        s3.setInternalMarks(36); s3.setMaxInternalMarks(40); s3.setExamMarks(53); s3.setMaxExamMarks(60);
        s3.setTimetableSlot("Mon/Thu 14:00-15:00");
        subjectRepo.saveAll(List.of(s1, s2, s3));

        Note n1 = new Note();
        n1.setUserId(uid);
        n1.setTitle("[Sample] Graph Algorithms — BFS, DFS & Dijkstra");
        n1.setSubject("Data Structures & Algorithms");
        n1.setSemester("Semester 4");
        n1.setUnit("Unit 3");
        n1.setBookmarked(true);
        n1.setTags("graphs,shortest-path,exam");
        n1.setContent("# Graph Traversal & Shortest Paths\n\n## Breadth-First Search (BFS)\n- Uses a **Queue** (FIFO)\n- Time Complexity: `O(V + E)`\n\n```python\nfrom collections import deque\ndef bfs(adj, start):\n    visited = {start}\n    q = deque([start])\n    while q:\n        node = q.popleft()\n        for nxt in adj[node]:\n            if nxt not in visited:\n                visited.add(nxt)\n                q.append(nxt)\n```\n\n| Algorithm | Data Structure | Complexity |\n|---|---|---|\n| BFS | Queue | O(V + E) |\n| Dijkstra | Min-Heap | O((V + E) log V) |\n");
        n1.setHighlightsJson("[\"BFS guarantees shortest path in unweighted graphs\",\"Dijkstra requires non-negative edge weights\"]");

        Note n2 = new Note();
        n2.setUserId(uid);
        n2.setTitle("[Sample] CPU Scheduling & Deadlocks");
        n2.setSubject("Operating Systems");
        n2.setSemester("Semester 4");
        n2.setUnit("Unit 2");
        n2.setTags("scheduling,bankers-algorithm");
        n2.setContent("# CPU Scheduling\n\n- **FCFS**: Non-preemptive, convoy effect\n- **SJF**: Optimal average waiting time\n- **Round Robin**: Fair time quantum `q`\n\n## Deadlock Conditions (Coffman)\n1. Mutual Exclusion\n2. Hold and Wait\n3. No Preemption\n4. Circular Wait\n");
        noteRepo.saveAll(List.of(n1, n2));

        LocalDate today = LocalDate.now();
        TaskItem t1 = new TaskItem();
        t1.setUserId(uid); t1.setTitle("[Sample] Complete Dijkstra Lab Assignment"); t1.setCategory("Assignment");
        t1.setPriority("HIGH"); t1.setStatus("TODO"); t1.setDueDate(today.plusDays(2)); t1.setLabels("CS401,Lab");

        TaskItem t2 = new TaskItem();
        t2.setUserId(uid); t2.setTitle("[Sample] Revise OS Unit 2 Deadlocks"); t2.setCategory("Study");
        t2.setPriority("MEDIUM"); t2.setStatus("IN_PROGRESS"); t2.setDueDate(today); t2.setLabels("CS402");

        TaskItem t3 = new TaskItem();
        t3.setUserId(uid); t3.setTitle("[Sample] Normalize ER Diagram for DBMS"); t3.setCategory("Assignment");
        t3.setPriority("URGENT"); t3.setStatus("TODO"); t3.setDueDate(today.plusDays(1)); t3.setLabels("CS403");
        taskRepo.saveAll(List.of(t1, t2, t3));

        AcademicEvent e1 = new AcademicEvent();
        e1.setUserId(uid); e1.setTitle("[Sample] CS401 Mid-Semester Exam"); e1.setEventType("EXAM");
        e1.setSubject("Data Structures & Algorithms"); e1.setEventDate(today.plusDays(10)); e1.setStartTime("09:30"); e1.setEndTime("11:30"); e1.setLocation("Hall A-201");

        AcademicEvent e2 = new AcademicEvent();
        e2.setUserId(uid); e2.setTitle("[Sample] CS402 Operating Systems Exam"); e2.setEventType("EXAM");
        e2.setSubject("Operating Systems"); e2.setEventDate(today.plusDays(14)); e2.setStartTime("14:00"); e2.setEndTime("16:00"); e2.setLocation("Hall B-104");
        eventRepo.saveAll(List.of(e1, e2));

        MindMap mm = new MindMap();
        mm.setUserId(uid);
        mm.setTitle("[Sample] Data Structures Overview");
        mm.setSubject("Data Structures & Algorithms");
        mm.setNodesJson("[{\"id\":\"1\",\"position\":{\"x\":250,\"y\":40},\"data\":{\"label\":\"Data Structures\",\"color\":\"#6366f1\"}},{\"id\":\"2\",\"position\":{\"x\":80,\"y\":170},\"data\":{\"label\":\"Linear (Array, Stack, Queue)\",\"color\":\"#0ea5e9\"}},{\"id\":\"3\",\"position\":{\"x\":400,\"y\":170},\"data\":{\"label\":\"Non-Linear (Trees, Graphs)\",\"color\":\"#10b981\"}}]");
        mm.setEdgesJson("[{\"id\":\"e1-2\",\"source\":\"1\",\"target\":\"2\",\"label\":\"sequential\"},{\"id\":\"e1-3\",\"source\":\"1\",\"target\":\"3\",\"label\":\"hierarchical\"}]");
        mindMapRepo.save(mm);

        StudyPlan sp = new StudyPlan();
        sp.setUserId(uid);
        sp.setTitle("[Sample] Mid-Sem DSA Prep");
        sp.setSubject("Data Structures & Algorithms");
        sp.setExamDate(today.plusDays(10));
        sp.setDailyHours(2.5);
        sp.setTopicsJson("[{\"id\":\"t1\",\"title\":\"Trees & BST\",\"difficulty\":\"Medium\",\"hours\":3,\"completed\":true},{\"id\":\"t2\",\"title\":\"AVL & Red-Black Trees\",\"difficulty\":\"Hard\",\"hours\":4,\"completed\":false},{\"id\":\"t3\",\"title\":\"Graph Shortest Paths\",\"difficulty\":\"Hard\",\"hours\":4,\"completed\":false}]");
        sp.setScheduleJson("[]");
        studyPlanRepo.save(sp);

        CodeProject cp = new CodeProject();
        cp.setUserId(uid);
        cp.setTitle("[Sample] Binary Search in Python");
        cp.setLanguage("python");
        cp.setFilesJson("[{\"name\":\"main.py\",\"content\":\"def binary_search(arr, target):\\n    lo, hi = 0, len(arr) - 1\\n    while lo <= hi:\\n        mid = (lo + hi) // 2\\n        if arr[mid] == target:\\n            return mid\\n        elif arr[mid] < target:\\n            lo = mid + 1\\n        else:\\n            hi = mid - 1\\n    return -1\\n\\nnums = [2, 5, 8, 12, 16, 23, 38]\\nprint('Found at index:', binary_search(nums, 16))\\n\"}]");
        cp.setStdin("");
        cp.setLastOutput("Found at index: 4");
        codeRepo.save(cp);

        FlashcardDeck deck = new FlashcardDeck();
        deck.setUserId(uid);
        deck.setTitle("[Sample] Big-O & OS Essentials");
        deck.setSubject("CS401 / CS402");
        deck.setCardsJson("[{\"front\":\"Time complexity of Binary Search?\",\"back\":\"O(log n)\"},{\"front\":\"4 Coffman conditions for Deadlock?\",\"back\":\"Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait\"},{\"front\":\"What is Thrashing in OS?\",\"back\":\"Excessive paging where the system spends more time swapping pages than executing instructions.\"}]");
        flashcardRepo.save(deck);

        Quiz quiz = new Quiz();
        quiz.setUserId(uid);
        quiz.setTitle("[Sample] DSA Quick Check");
        quiz.setSubject("Data Structures & Algorithms");
        quiz.setQuestionsJson("[{\"question\":\"Which data structure is used by BFS?\",\"options\":[\"Stack\",\"Queue\",\"Priority Queue\",\"Hash Set\"],\"answerIndex\":1},{\"question\":\"Worst-case time complexity of QuickSort?\",\"options\":[\"O(n log n)\",\"O(n)\",\"O(n^2)\",\"O(log n)\"],\"answerIndex\":2}]");
        quizRepo.save(quiz);

        ProjectWorkspace pw = new ProjectWorkspace();
        pw.setUserId(uid);
        pw.setTitle("[Sample] Smart Campus Navigator");
        pw.setDescription("Shortest-path campus navigation web app for university hackathon.");
        pw.setProjectType("Hackathon");
        pw.setRepoUrl("https://github.com/example/campus-navigator");
        pw.setMilestonesJson("[{\"title\":\"Graph Data Model\",\"done\":true},{\"title\":\"Dijkstra Route API\",\"done\":false}]");
        pw.setTasksJson("[{\"id\":\"p1\",\"title\":\"Collect building coordinates\",\"assignee\":\"Aarav\",\"status\":\"DONE\"},{\"id\":\"p2\",\"title\":\"Build interactive map UI\",\"assignee\":\"Priya\",\"status\":\"IN_PROGRESS\"},{\"id\":\"p3\",\"title\":\"Write unit tests\",\"assignee\":\"Rohan\",\"status\":\"TODO\"}]");
        pw.setMembersJson("[\"Aarav (Lead)\",\"Priya (Frontend)\",\"Rohan (Backend)\"]");
        projectRepo.save(pw);

        for (int i = 0; i < 5; i++) {
            FocusSession fs = new FocusSession();
            fs.setUserId(uid);
            fs.setSubject(i % 2 == 0 ? "Data Structures & Algorithms" : "Operating Systems");
            fs.setDurationMinutes(25 + i * 10);
            fs.setSessionType("POMODORO");
            fs.setCompletedAt(Instant.now().minus(i, ChronoUnit.DAYS));
            focusRepo.save(fs);
        }
    }
}
