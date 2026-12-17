package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

@Entity
public class RecoveryCheckIn {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "mother_id")
    @JsonIgnoreProperties({
            "clinic",
            "doctor",
            "user",
            "carePlans"
    })
    private Mother mother;

    private String checkInDate;
    private int painLevel;
    private String bleeding;
    private int sleepHours;
    private String mood;
    private double temperature;
    private String notes;

    public RecoveryCheckIn() {
    }

    public RecoveryCheckIn(Long id, Mother mother, String checkInDate,
                           int painLevel, String bleeding,
                           int sleepHours, String mood,
                           double temperature, String notes) {
        this.id = id;
        this.mother = mother;
        this.checkInDate = checkInDate;
        this.painLevel = painLevel;
        this.bleeding = bleeding;
        this.sleepHours = sleepHours;
        this.mood = mood;
        this.temperature = temperature;
        this.notes = notes;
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

    public String getCheckInDate() {
        return checkInDate;
    }

    public void setCheckInDate(String checkInDate) {
        this.checkInDate = checkInDate;
    }

    public int getPainLevel() {
        return painLevel;
    }

    public void setPainLevel(int painLevel) {
        this.painLevel = painLevel;
    }

    public String getBleeding() {
        return bleeding;
    }

    public void setBleeding(String bleeding) {
        this.bleeding = bleeding;
    }

    public int getSleepHours() {
        return sleepHours;
    }

    public void setSleepHours(int sleepHours) {
        this.sleepHours = sleepHours;
    }

    public String getMood() {
        return mood;
    }

    public void setMood(String mood) {
        this.mood = mood;
    }

    public double getTemperature() {
        return temperature;
    }

    public void setTemperature(double temperature) {
        this.temperature = temperature;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}