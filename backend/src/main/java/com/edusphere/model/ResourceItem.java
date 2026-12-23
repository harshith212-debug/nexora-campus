package com.edusphere.model;

import jakarta.persistence.*;

@Entity
@Table(name = "resources")
public class ResourceItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId; // null = global official resource

    @Column(nullable = false)
    private String title;

    private String category = "Textbook"; // Textbook, Lecture Notes, Question Paper, Reference, Programming, Video, Official Portal
    private String university = "All";
    private String branch = "CSE";
    private String semester = "All";
    private String subject = "General";
    private String unit = "All";

    @Column(nullable = false)
    private String url;

    @Column(columnDefinition = "TEXT")
    private String description = "";

    private boolean bookmarked = false;
    private boolean official = false;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getUniversity() { return university; }
    public void setUniversity(String university) { this.university = university; }
    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public String getUrl() { return url; }
    public void setUrl(String url) { this.url = url; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public boolean isBookmarked() { return bookmarked; }
    public void setBookmarked(boolean bookmarked) { this.bookmarked = bookmarked; }
    public boolean isOfficial() { return official; }
    public void setOfficial(boolean official) { this.official = official; }
}
