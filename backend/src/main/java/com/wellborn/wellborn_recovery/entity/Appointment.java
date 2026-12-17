
package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.persistence.*;

@Entity
public class Appointment {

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

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    @JsonIgnore
    private Doctor doctor;

    private String appointmentDate;
    private String appointmentTime;
    private String appointmentType;
    private String status;
    private String notes;

    public Appointment() {
    }

    public Appointment(
            Long id,
            Mother mother,
            Doctor doctor,
            String appointmentDate,
            String appointmentTime,
            String appointmentType,
            String status,
            String notes) {

        this.id = id;
        this.mother = mother;
        this.doctor = doctor;
        this.appointmentDate = appointmentDate;
        this.appointmentTime = appointmentTime;
        this.appointmentType = appointmentType;
        this.status = status;
        this.notes = notes;
    }

    public record DoctorReference(
            Long id,
            String doctorName,
            String specialization) {
    }

    @JsonProperty(access = JsonProperty.Access.READ_ONLY)
    public DoctorReference getDoctorReference() {

        if (doctor == null) {
            return null;
        }

        return new DoctorReference(
                doctor.getId(),
                doctor.getDoctorName(),
                doctor.getSpecialization()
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

    public Doctor getDoctor() {
        return doctor;
    }

    public void setDoctor(Doctor doctor) {
        this.doctor = doctor;
    }

    public String getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(
            String appointmentDate) {

        this.appointmentDate = appointmentDate;
    }

    public String getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(
            String appointmentTime) {

        this.appointmentTime = appointmentTime;
    }

    public String getAppointmentType() {
        return appointmentType;
    }

    public void setAppointmentType(
            String appointmentType) {

        this.appointmentType = appointmentType;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
