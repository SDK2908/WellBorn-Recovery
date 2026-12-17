package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
public class CarePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String planTitle;

    @Column(length = 1000)
    private String exercisePlan;

    @Column(length = 1000)
    private String nutritionPlan;

    @Column(length = 1000)
    private String medicationPlan;

    @Column(length = 1000)
    private String lifestyleRecommendations;

    private String nextFollowUpDate;

    private String status;

    @ManyToOne
    @JoinColumn(name = "mother_id")
    @   JsonIgnoreProperties({
            "clinic",
            "doctor",
            "user",
            "carePlans"
    })
    private Mother mother;

    public CarePlan() {
    }

    public CarePlan(Long id, String planTitle,
                    String exercisePlan,
                    String nutritionPlan,
                    String medicationPlan,
                    String lifestyleRecommendations,
                    String nextFollowUpDate,
                    String status,
                    Mother mother) {

        this.id = id;
        this.planTitle = planTitle;
        this.exercisePlan = exercisePlan;
        this.nutritionPlan = nutritionPlan;
        this.medicationPlan = medicationPlan;
        this.lifestyleRecommendations = lifestyleRecommendations;
        this.nextFollowUpDate = nextFollowUpDate;
        this.status = status;
        this.mother = mother;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPlanTitle() {
        return planTitle;
    }

    public void setPlanTitle(String planTitle) {
        this.planTitle = planTitle;
    }

    public String getExercisePlan() {
        return exercisePlan;
    }

    public void setExercisePlan(String exercisePlan) {
        this.exercisePlan = exercisePlan;
    }

    public String getNutritionPlan() {
        return nutritionPlan;
    }

    public void setNutritionPlan(String nutritionPlan) {
        this.nutritionPlan = nutritionPlan;
    }

    public String getMedicationPlan() {
        return medicationPlan;
    }

    public void setMedicationPlan(String medicationPlan) {
        this.medicationPlan = medicationPlan;
    }

    public String getLifestyleRecommendations() {
        return lifestyleRecommendations;
    }

    public void setLifestyleRecommendations(String lifestyleRecommendations) {
        this.lifestyleRecommendations = lifestyleRecommendations;
    }

    public String getNextFollowUpDate() {
        return nextFollowUpDate;
    }

    public void setNextFollowUpDate(String nextFollowUpDate) {
        this.nextFollowUpDate = nextFollowUpDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Mother getMother() {
        return mother;
    }

    public void setMother(Mother mother) {
        this.mother = mother;
    }
}