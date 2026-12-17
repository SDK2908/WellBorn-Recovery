package com.wellborn.wellborn_recovery.entity;

import jakarta.persistence.*;

@Entity
public class Clinic {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    private String clinicName;
    private String email;
    private String phoneNumber;
    private String address;
    private String status;

    private String licenseNumber;
    private String hospitalType;
    private String verificationStatus;
    private Integer programWeeks;
    private Integer escalationHours;
    private Boolean active;
    private Boolean goLive;

    public Clinic() {
    }

    public Clinic(User user, Long id, String clinicName, String email, String phoneNumber, String address, String licenseNumber, String hospitalType, String status, Integer programWeeks, Integer escalationHours, String verificationStatus, Boolean active, Boolean goLive) {
        this.user = user;
        this.id = id;
        this.clinicName = clinicName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.address = address;
        this.licenseNumber = licenseNumber;
        this.hospitalType = hospitalType;
        this.status = status;
        this.programWeeks = programWeeks;
        this.escalationHours = escalationHours;
        this.verificationStatus = verificationStatus;
        this.active = active;
        this.goLive = goLive;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getClinicName() {
        return clinicName;
    }

    public void setClinicName(String clinicName) {
        this.clinicName = clinicName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getHospitalType() {
        return hospitalType;
    }

    public void setHospitalType(String hospitalType) {
        this.hospitalType = hospitalType;
    }

    public String getLicenseNumber() {
        return licenseNumber;
    }

    public void setLicenseNumber(String licenseNumber) {
        this.licenseNumber = licenseNumber;
    }

    public String getVerificationStatus() {
        return verificationStatus;
    }

    public void setVerificationStatus(String verificationStatus) {
        this.verificationStatus = verificationStatus;
    }

    public Integer getProgramWeeks() {
        return programWeeks;
    }

    public void setProgramWeeks(Integer programWeeks) {
        this.programWeeks = programWeeks;
    }

    public Integer getEscalationHours() {
        return escalationHours;
    }

    public void setEscalationHours(Integer escalationHours) {
        this.escalationHours = escalationHours;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public Boolean getGoLive() {
        return goLive;
    }

    public void setGoLive(Boolean goLive) {
        this.goLive = goLive;
    }
}