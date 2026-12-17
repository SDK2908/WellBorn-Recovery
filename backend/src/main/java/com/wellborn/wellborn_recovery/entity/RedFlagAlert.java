
package com.wellborn.wellborn_recovery.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "red_flag_alerts",
        indexes = {
                @Index(name = "idx_alert_mother", columnList = "mother_id"),
                @Index(name = "idx_alert_status", columnList = "status"),
                @Index(name = "idx_alert_deadline", columnList = "escalation_due_at")
        }
)
public class RedFlagAlert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "mother_id", nullable = false)
    private Mother mother;

    @OneToOne(optional = false)
    @JoinColumn(name = "checkin_id", nullable = false, unique = true)
    private RecoveryCheckIn checkIn;

    @Column(nullable = false, length = 2000)
    private String symptoms;

    @Column(nullable = false)
    private String severity;

    @Column(nullable = false)
    private String status = "OPEN";

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "escalation_due_at", nullable = false)
    private LocalDateTime escalationDueAt;

    private LocalDateTime acknowledgedAt;

    private LocalDateTime escalatedAt;

    private LocalDateTime resolvedAt;

    private String acknowledgedBy;

    private String resolvedBy;

    @Column(length = 2000)
    private String resolutionNotes;

    @Version
    private Long version;

    @PrePersist
    public void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Mother getMother() {
        return mother;
    }

    public void setMother(Mother mother) {
        this.mother = mother;
    }

    public RecoveryCheckIn getCheckIn() {
        return checkIn;
    }

    public void setCheckIn(RecoveryCheckIn checkIn) {
        this.checkIn = checkIn;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getSeverity() {
        return severity;
    }

    public void setSeverity(String severity) {
        this.severity = severity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getEscalationDueAt() {
        return escalationDueAt;
    }

    public void setEscalationDueAt(LocalDateTime value) {
        this.escalationDueAt = value;
    }

    public LocalDateTime getAcknowledgedAt() {
        return acknowledgedAt;
    }

    public void setAcknowledgedAt(LocalDateTime value) {
        this.acknowledgedAt = value;
    }

    public LocalDateTime getEscalatedAt() {
        return escalatedAt;
    }

    public void setEscalatedAt(LocalDateTime value) {
        this.escalatedAt = value;
    }

    public LocalDateTime getResolvedAt() {
        return resolvedAt;
    }

    public void setResolvedAt(LocalDateTime value) {
        this.resolvedAt = value;
    }

    public String getAcknowledgedBy() {
        return acknowledgedBy;
    }

    public void setAcknowledgedBy(String value) {
        this.acknowledgedBy = value;
    }

    public String getResolvedBy() {
        return resolvedBy;
    }

    public void setResolvedBy(String value) {
        this.resolvedBy = value;
    }

    public String getResolutionNotes() {
        return resolutionNotes;
    }

    public void setResolutionNotes(String value) {
        this.resolutionNotes = value;
    }

    public Long getVersion() {
        return version;
    }
}
