package com.edusphere.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "career_items")
public class CareerItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String title;

    private String itemType = "SKILL"; // SKILL, CERTIFICATION, INTERNSHIP, HACKATHON, RESUME
    private String organization = "";
    private String status = "IN_PROGRESS"; // IN_PROGRESS, APPLIED, COMPLETED
    private String deadline = "";
    private String officialUrl = "";

    @Column(columnDefinition = "TEXT")
    private String details = "";

    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getItemType() { return itemType; }
    public void setItemType(String itemType) { this.itemType = itemType; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getDeadline() { return deadline; }
    public void setDeadline(String deadline) { this.deadline = deadline; }
    public String getOfficialUrl() { return officialUrl; }
    public void setOfficialUrl(String officialUrl) { this.officialUrl = officialUrl; }
    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
