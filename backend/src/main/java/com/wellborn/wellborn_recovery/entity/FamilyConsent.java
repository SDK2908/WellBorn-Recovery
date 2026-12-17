
package com.wellborn.wellborn_recovery.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "family_consents")
public class FamilyConsent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(
            name = "family_id",
            nullable = false,
            unique = true
    )
    @JsonIgnore
    private Family family;

    @Column(nullable = false)
    private boolean appointmentsAllowed = false;

    @Column(nullable = false)
    private boolean carePlansAllowed = false;

    @Column(nullable = false)
    private String status = "PENDING";

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    private LocalDateTime grantedAt;

    private LocalDateTime revokedAt;

    @Version
    private Long version;

    public FamilyConsent() {
    }

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        if (status == null) {
            status = "PENDING";
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Family getFamily() {
        return family;
    }

    public void setFamily(Family family) {
        this.family = family;
    }

    public boolean isAppointmentsAllowed() {
        return appointmentsAllowed;
    }

    public void setAppointmentsAllowed(
            boolean appointmentsAllowed) {

        this.appointmentsAllowed =
                appointmentsAllowed;
    }

    public boolean isCarePlansAllowed() {
        return carePlansAllowed;
    }

    public void setCarePlansAllowed(
            boolean carePlansAllowed) {

        this.carePlansAllowed =
                carePlansAllowed;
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

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getGrantedAt() {
        return grantedAt;
    }

    public void setGrantedAt(
            LocalDateTime grantedAt) {

        this.grantedAt = grantedAt;
    }

    public LocalDateTime getRevokedAt() {
        return revokedAt;
    }

    public void setRevokedAt(
            LocalDateTime revokedAt) {

        this.revokedAt = revokedAt;
    }

    public Long getVersion() {
        return version;
    }
}
