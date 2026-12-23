package com.edusphere.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    private String university = "State Technical University";
    private String degree = "B.Tech";
    private String branch = "Computer Science & Engineering";
    private String semester = "Semester 4";
    private String fontSize = "medium";
    private String language = "en";
    private int dailyGoalMinutes = 180;
    private String theme = "light";
    private boolean aiEnabled = false;
    private double minAttendancePct = 75.0;

    @Column(columnDefinition = "TEXT")
    private String gradingScaleJson = "[{\"grade\":\"O\",\"min\":90,\"points\":10},{\"grade\":\"A+\",\"min\":80,\"points\":9},{\"grade\":\"A\",\"min\":70,\"points\":8},{\"grade\":\"B+\",\"min\":60,\"points\":7},{\"grade\":\"B\",\"min\":50,\"points\":6},{\"grade\":\"C\",\"min\":40,\"points\":5},{\"grade\":\"F\",\"min\":0,\"points\":0}]";

    @Column(columnDefinition = "TEXT")
    private String dashboardWidgetsJson = "[\"tasks\",\"exams\",\"goals\",\"subjects\",\"notes\",\"projects\",\"activity\",\"calendar\"]";

    private String resetToken;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public String getDegree() { return degree; }
    public void setDegree(String degree) { this.degree = degree; }
    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
    public String getFontSize() { return fontSize; }
    public void setFontSize(String fontSize) { this.fontSize = fontSize; }
    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }
    public int getDailyGoalMinutes() { return dailyGoalMinutes; }
    public void setDailyGoalMinutes(int dailyGoalMinutes) { this.dailyGoalMinutes = dailyGoalMinutes; }
    public String getTheme() { return theme; }
    public void setTheme(String theme) { this.theme = theme; }
    public boolean isAiEnabled() { return aiEnabled; }
    public void setAiEnabled(boolean aiEnabled) { this.aiEnabled = aiEnabled; }
    public double getMinAttendancePct() { return minAttendancePct; }
    public void setMinAttendancePct(double minAttendancePct) { this.minAttendancePct = minAttendancePct; }
    public String getGradingScaleJson() { return gradingScaleJson; }
    public void setGradingScaleJson(String gradingScaleJson) { this.gradingScaleJson = gradingScaleJson; }
    public String getDashboardWidgetsJson() { return dashboardWidgetsJson; }
    public void setDashboardWidgetsJson(String dashboardWidgetsJson) { this.dashboardWidgetsJson = dashboardWidgetsJson; }
    public String getResetToken() { return resetToken; }
    public void setResetToken(String resetToken) { this.resetToken = resetToken; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
