
package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "nurse_assignments",
        indexes = {
                @Index(
                        name = "idx_assignment_nurse",
                        columnList = "nurse_id"
                ),
                @Index(
                        name = "idx_assignment_mother",
                        columnList = "mother_id"
                )
        }
)
public class NurseAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "nurse_id", nullable = false)
    @JsonIgnore
    private Nurse nurse;

    @ManyToOne(optional = false)
    @JoinColumn(name = "mother_id", nullable = false)
    @JsonIgnore
    private Mother mother;

    @ManyToOne(optional = false)
    @JoinColumn(name = "clinic_id", nullable = false)
    @JsonIgnore
    private Clinic clinic;

    @Column(nullable = false)
    private LocalDateTime assignedAt;

    private LocalDateTime endedAt;

    @Column(nullable = false)
    private String status = "ACTIVE";

    public NurseAssignment() {
    }

    @PrePersist
    public void onCreate() {

        if (assignedAt == null) {
            assignedAt = LocalDateTime.now();
        }

        if (status == null) {
            status = "ACTIVE";
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Nurse getNurse() {
        return nurse;
    }

    public void setNurse(Nurse nurse) {
        this.nurse = nurse;
    }

    public Mother getMother() {
        return mother;
    }

    public void setMother(Mother mother) {
        this.mother = mother;
    }

    public Clinic getClinic() {
        return clinic;
    }

    public void setClinic(Clinic clinic) {
        this.clinic = clinic;
    }

    public LocalDateTime getAssignedAt() {
        return assignedAt;
    }

    public void setAssignedAt(
            LocalDateTime assignedAt) {

        this.assignedAt = assignedAt;
    }

    public LocalDateTime getEndedAt() {
        return endedAt;
    }

    public void setEndedAt(
            LocalDateTime endedAt) {

        this.endedAt = endedAt;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
