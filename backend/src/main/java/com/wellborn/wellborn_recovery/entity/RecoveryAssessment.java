
package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
public class RecoveryAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "mother_id")
    @JsonIgnore
    private Mother mother;

    private String assessmentDate;
    private String physicalRecovery;
    private String mentalWellbeing;
    private String woundHealing;
    private String breastfeedingStatus;
    private String overallRecovery;
    private String remarks;

    public RecoveryAssessment() {
    }

    public RecoveryAssessment(
            Long id,
            Mother mother,
            String assessmentDate,
            String physicalRecovery,
            String mentalWellbeing,
            String woundHealing,
            String breastfeedingStatus,
            String overallRecovery,
            String remarks) {

        this.id = id;
        this.mother = mother;
        this.assessmentDate = assessmentDate;
        this.physicalRecovery = physicalRecovery;
        this.mentalWellbeing = mentalWellbeing;
        this.woundHealing = woundHealing;
        this.breastfeedingStatus = breastfeedingStatus;
        this.overallRecovery = overallRecovery;
        this.remarks = remarks;
    }

    public record MotherReference(
            Long id,
            String fullName
    ) {}

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    public MotherReference getMotherReference() {

        if (mother == null) {
            return null;
        }

        return new MotherReference(
                mother.getId(),
                mother.getFullName()
        );
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Mother getMother() {
        return mother;
    }

    public void setMother(Mother mother) {
        this.mother = mother;
    }

    public String getAssessmentDate() {
        return assessmentDate;
    }

    public void setAssessmentDate(String assessmentDate) {
        this.assessmentDate = assessmentDate;
    }

    public String getPhysicalRecovery() {
        return physicalRecovery;
    }

    public void setPhysicalRecovery(String physicalRecovery) {
        this.physicalRecovery = physicalRecovery;
    }

    public String getMentalWellbeing() {
        return mentalWellbeing;
    }

    public void setMentalWellbeing(String mentalWellbeing) {
        this.mentalWellbeing = mentalWellbeing;
    }

    public String getWoundHealing() {
        return woundHealing;
    }

    public void setWoundHealing(String woundHealing) {
        this.woundHealing = woundHealing;
    }

    public String getBreastfeedingStatus() {
        return breastfeedingStatus;
    }

    public void setBreastfeedingStatus(
            String breastfeedingStatus) {

        this.breastfeedingStatus = breastfeedingStatus;
    }

    public String getOverallRecovery() {
        return overallRecovery;
    }

    public void setOverallRecovery(String overallRecovery) {
        this.overallRecovery = overallRecovery;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
