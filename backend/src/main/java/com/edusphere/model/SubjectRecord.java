package com.edusphere.model;

import jakarta.persistence.*;

@Entity
@Table(name = "subject_records")
public class SubjectRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String code;

    @Column(nullable = false)
    private String name;

    private String semester = "Semester 4";
    private int credits = 4;
    private int attendedClasses = 0;
    private int totalClasses = 0;
    private double internalMarks = 0;
    private double maxInternalMarks = 40;
    private double examMarks = 0;
    private double maxExamMarks = 60;
    private String timetableSlot = "";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getSemester() { return semester; }
    public void setSemester(String semester) { this.semester = semester; }
    public int getCredits() { return credits; }
    public void setCredits(int credits) { this.credits = credits; }
    public int getAttendedClasses() { return attendedClasses; }
    public void setAttendedClasses(int attendedClasses) { this.attendedClasses = attendedClasses; }
    public int getTotalClasses() { return totalClasses; }
    public void setTotalClasses(int totalClasses) { this.totalClasses = totalClasses; }
    public double getInternalMarks() { return internalMarks; }
    public void setInternalMarks(double internalMarks) { this.internalMarks = internalMarks; }
    public double getMaxInternalMarks() { return maxInternalMarks; }
    public void setMaxInternalMarks(double maxInternalMarks) { this.maxInternalMarks = maxInternalMarks; }
    public double getExamMarks() { return examMarks; }
    public void setExamMarks(double examMarks) { this.examMarks = examMarks; }
    public double getMaxExamMarks() { return maxExamMarks; }
    public void setMaxExamMarks(double maxExamMarks) { this.maxExamMarks = maxExamMarks; }
    public String getTimetableSlot() { return timetableSlot; }
    public void setTimetableSlot(String timetableSlot) { this.timetableSlot = timetableSlot; }
}
