package com.edusphere.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "document_records")
public class DocumentRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String title;

    private String docType = "LAB_RECORD"; // LAB_RECORD, ASSIGNMENT, PROJECT_REPORT, PRESENTATION
    private String subject = "";
    private String experimentNo = "";
    private String experimentDate = "";

    @Column(columnDefinition = "TEXT")
    private String contentJson = "{}";

    private Instant updatedAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDocType() { return docType; }
    public void setDocType(String docType) { this.docType = docType; }
    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }
    public String getExperimentNo() { return experimentNo; }
    public void setExperimentNo(String experimentNo) { this.experimentNo = experimentNo; }
    public String getExperimentDate() { return experimentDate; }
    public void setExperimentDate(String experimentDate) { this.experimentDate = experimentDate; }
    public String getContentJson() { return contentJson; }
    public void setContentJson(String contentJson) { this.contentJson = contentJson; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
