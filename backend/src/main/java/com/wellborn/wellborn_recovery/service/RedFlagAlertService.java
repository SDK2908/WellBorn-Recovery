
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.*;

@Service
@Transactional
public class RedFlagAlertService {

    private final RedFlagAlertRepository alerts;
    private final AlertActivityRepository activities;
    private final UserRepository users;
    private final MotherRepository mothers;
    private final DoctorRepository doctors;
    private final ClinicRepository clinics;
    private final NurseRepository nurses;
    private final NurseAssignmentRepository assignments;

    public RedFlagAlertService(
            RedFlagAlertRepository alerts,
            AlertActivityRepository activities,
            UserRepository users,
            MotherRepository mothers,
            DoctorRepository doctors,
            ClinicRepository clinics,
            NurseRepository nurses,
            NurseAssignmentRepository assignments) {

        this.alerts = alerts;
        this.activities = activities;
        this.users = users;
        this.mothers = mothers;
        this.doctors = doctors;
        this.clinics = clinics;
        this.nurses = nurses;
        this.assignments = assignments;
    }

    public record AlertResponse(
            Long id,
            Long motherId,
            String motherName,
            Long checkInId,
            String symptoms,
            String severity,
            String status,
            LocalDateTime createdAt,
            LocalDateTime escalationDueAt,
            LocalDateTime acknowledgedAt,
            LocalDateTime escalatedAt,
            LocalDateTime resolvedAt,
            String acknowledgedBy,
            String resolvedBy,
            String resolutionNotes
    ) {}

    public record ActivityResponse(
            Long id,
            String action,
            String performedBy,
            String notes,
            LocalDateTime createdAt
    ) {}

    public record AlertSummary(
            long totalAlerts,
            long openAlerts,
            long acknowledgedAlerts,
            long escalatedAlerts,
            long resolvedAlerts,
            long criticalAlerts
    ) {}

    private ResponseStatusException denied() {
        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Alert access denied"
        );
    }

    private String role(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            throw denied();
        }

        for (String role : List.of(
                "MOTHER", "DOCTOR", "NURSE", "CLINIC")) {

            if (auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority()
                            .equals("ROLE_" + role))) {
                return role;
            }
        }

        throw denied();
    }

    private User requireUser(Authentication auth) {
        User user = users.findByUsername(auth.getName());

        if (user == null) {
            throw denied();
        }

        return user;
    }

    private Nurse requireNurse(User user) {
        Nurse nurse = nurses.findByUser(user)
                .orElseThrow(this::denied);

        if (!"ACTIVE".equalsIgnoreCase(nurse.getStatus())) {
            throw denied();
        }

        return nurse;
    }

    private boolean sameClinic(Clinic first, Clinic second) {
        return first != null &&
                second != null &&
                Objects.equals(first.getId(), second.getId());
    }

    private void verifyAccess(
            RedFlagAlert alert,
            Authentication auth) {

        String role = role(auth);
        User user = requireUser(auth);
        Mother mother = alert.getMother();

        boolean allowed = switch (role) {

            case "MOTHER" -> mothers.findByUser(user)
                    .map(m -> Objects.equals(
                            m.getId(), mother.getId()))
                    .orElse(false);

            case "DOCTOR" -> {
                Doctor doctor = doctors.findByUser(user);

                yield doctor != null &&
                        mother.getDoctor() != null &&
                        Objects.equals(
                                doctor.getId(),
                                mother.getDoctor().getId()
                        ) &&
                        sameClinic(
                                doctor.getClinic(),
                                mother.getClinic()
                        );
            }

            case "CLINIC" -> sameClinic(
                    clinics.findByUser(user),
                    mother.getClinic()
            );

            case "NURSE" -> {
                Nurse nurse = requireNurse(user);

                yield sameClinic(
                        nurse.getClinic(),
                        mother.getClinic()
                ) && assignments
                        .existsByNurseIdAndMotherIdAndStatus(
                                nurse.getId(),
                                mother.getId(),
                                "ACTIVE"
                        );
            }

            default -> false;
        };

        if (!allowed) {
            throw denied();
        }
    }

    private void recordActivity(
            RedFlagAlert alert,
            String action,
            String actor,
            String notes) {

        AlertActivity activity = new AlertActivity();

        activity.setAlert(alert);
        activity.setAction(action);
        activity.setPerformedBy(actor);
        activity.setNotes(notes);

        activities.save(activity);
    }

    // Called automatically after saving a mother check-in.

    public void evaluateCheckIn(RecoveryCheckIn checkIn) {

        if (alerts.existsByCheckInId(checkIn.getId())) {
            return;
        }

        List<String> symptoms = new ArrayList<>();
        boolean critical = false;

        if (checkIn.getPainLevel() >= 8) {
            symptoms.add("Severe pain reported");
            critical = true;
        }

        if (checkIn.getTemperature() >= 100.4) {
            symptoms.add("High temperature reported");
            critical = true;
        }

        if ("Heavy".equalsIgnoreCase(checkIn.getBleeding())) {
            symptoms.add("Heavy bleeding reported");
            critical = true;
        }

        if (checkIn.getSleepHours() <= 3) {
            symptoms.add("Very low sleep duration reported");
        }

        if ("Very Low".equalsIgnoreCase(checkIn.getMood())) {
            symptoms.add("Very low mood reported");
        }

        if (symptoms.isEmpty()) {
            return;
        }

        Mother mother = checkIn.getMother();
        Clinic clinic = mother.getClinic();

        int hours = 24;

        if (clinic != null &&
                clinic.getEscalationHours() != null &&
                clinic.getEscalationHours() > 0) {

            hours = clinic.getEscalationHours();
        }

        LocalDateTime now = LocalDateTime.now();

        RedFlagAlert alert = new RedFlagAlert();

        alert.setMother(mother);
        alert.setCheckIn(checkIn);
        alert.setSymptoms(String.join("; ", symptoms));
        alert.setSeverity(critical ? "CRITICAL" : "WARNING");
        alert.setStatus("OPEN");
        alert.setCreatedAt(now);

        // Critical flags appear in the escalation queue immediately.
        alert.setEscalationDueAt(
                critical ? now : now.plusHours(hours)
        );

        if (critical) {
            alert.setStatus("ESCALATED");
            alert.setEscalatedAt(now);
        }

        RedFlagAlert saved = alerts.save(alert);

        recordActivity(
                saved,
                "CREATED",
                "SYSTEM",
                "Automatic check-in screening"
        );

        if (critical) {
            recordActivity(
                    saved,
                    "ESCALATED",
                    "SYSTEM",
                    "Immediate critical screening flag"
            );
        }
    }

    private AlertResponse toResponse(
            RedFlagAlert alert,
            String viewerRole) {

        boolean clinicalStaff =
                "DOCTOR".equals(viewerRole) ||
                        "NURSE".equals(viewerRole);

        boolean clinicViewer = "CLINIC".equals(viewerRole);

        return new AlertResponse(
                alert.getId(),
                alert.getMother().getId(),
                alert.getMother().getFullName(),
                clinicViewer ? null : alert.getCheckIn().getId(),
                clinicViewer
                        ? "Clinical review required"
                        : alert.getSymptoms(),
                alert.getSeverity(),
                alert.getStatus(),
                alert.getCreatedAt(),
                alert.getEscalationDueAt(),
                alert.getAcknowledgedAt(),
                alert.getEscalatedAt(),
                alert.getResolvedAt(),
                clinicalStaff ? alert.getAcknowledgedBy() : null,
                clinicalStaff ? alert.getResolvedBy() : null,
                clinicalStaff ? alert.getResolutionNotes() : null
        );
    }

    private List<RedFlagAlert> scopedAlerts(Authentication auth) {

        String role = role(auth);
        User user = requireUser(auth);

        List<RedFlagAlert> result = switch (role) {

            case "MOTHER" -> {
                Mother mother = mothers.findByUser(user)
                        .orElseThrow(this::denied);

                yield alerts.findByMotherIdOrderByCreatedAtDesc(
                        mother.getId()
                );
            }

            case "DOCTOR" -> {
                Doctor doctor = doctors.findByUser(user);

                if (doctor == null) {
                    throw denied();
                }

                yield alerts
                        .findByMotherDoctorIdOrderByCreatedAtDesc(
                                doctor.getId()
                        ).stream()
                        .filter(a -> sameClinic(
                                doctor.getClinic(),
                                a.getMother().getClinic()
                        ))
                        .toList();
            }

            case "CLINIC" -> {
                Clinic clinic = clinics.findByUser(user);

                if (clinic == null) {
                    throw denied();
                }

                yield alerts
                        .findByMotherClinicIdOrderByCreatedAtDesc(
                                clinic.getId()
                        );
            }

            case "NURSE" -> {
                Nurse nurse = requireNurse(user);

                List<Long> motherIds = assignments
                        .findByNurseIdAndStatus(
                                nurse.getId(), "ACTIVE")
                        .stream()
                        .map(a -> a.getMother().getId())
                        .distinct()
                        .toList();

                if (motherIds.isEmpty()) {
                    yield List.of();
                }

                yield alerts
                        .findByMotherIdInOrderByCreatedAtDesc(
                                motherIds
                        ).stream()
                        .filter(a -> sameClinic(
                                nurse.getClinic(),
                                a.getMother().getClinic()
                        ))
                        .toList();
            }

            default -> throw denied();
        };

        return result;
    }

    @Transactional(readOnly = true)
    public List<AlertResponse> getMyAlerts(Authentication auth) {

        String viewerRole = role(auth);

        return scopedAlerts(auth).stream()
                .map(a -> toResponse(a, viewerRole))
                .toList();
    }

    @Transactional(readOnly = true)
    public AlertSummary getSummary(Authentication auth) {

        List<RedFlagAlert> records = scopedAlerts(auth);

        return new AlertSummary(
                records.size(),
                countStatus(records, "OPEN"),
                countStatus(records, "ACKNOWLEDGED"),
                countStatus(records, "ESCALATED"),
                countStatus(records, "RESOLVED"),
                records.stream()
                        .filter(a -> "CRITICAL".equals(a.getSeverity()))
                        .filter(a -> !"RESOLVED".equals(a.getStatus()))
                        .count()
        );
    }

    private long countStatus(
            List<RedFlagAlert> records,
            String status) {

        return records.stream()
                .filter(a -> status.equals(a.getStatus()))
                .count();
    }

    private RedFlagAlert lockAlert(Long id) {

        return alerts.findForUpdate(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Alert not found"
                        )
                );
    }

    public AlertResponse acknowledge(
            Long id,
            Authentication auth) {

        String role = role(auth);

        if (!Set.of("DOCTOR", "NURSE").contains(role)) {
            throw denied();
        }

        RedFlagAlert alert = lockAlert(id);

        verifyAccess(alert, auth);

        if ("RESOLVED".equals(alert.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resolved alerts cannot be acknowledged"
            );
        }

        if (alert.getAcknowledgedAt() == null) {

            alert.setAcknowledgedAt(LocalDateTime.now());
            alert.setAcknowledgedBy(auth.getName());

            if ("OPEN".equals(alert.getStatus())) {
                alert.setStatus("ACKNOWLEDGED");
            }

            recordActivity(
                    alert,
                    "ACKNOWLEDGED",
                    auth.getName(),
                    "Alert reviewed by " + role
            );
        }

        return toResponse(alerts.save(alert), role);
    }

    public AlertResponse resolve(
            Long id,
            String notes,
            Authentication auth) {

        if (!"DOCTOR".equals(role(auth))) {
            throw denied();
        }

        if (notes == null ||
                notes.isBlank() ||
                notes.length() > 2000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Resolution notes are required (maximum 2000 characters)"
            );
        }

        RedFlagAlert alert = lockAlert(id);

        verifyAccess(alert, auth);

        if ("RESOLVED".equals(alert.getStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Alert is already resolved"
            );
        }

        alert.setStatus("RESOLVED");
        alert.setResolvedAt(LocalDateTime.now());
        alert.setResolvedBy(auth.getName());
        alert.setResolutionNotes(notes.trim());

        recordActivity(
                alert,
                "RESOLVED",
                auth.getName(),
                notes.trim()
        );

        return toResponse(alerts.save(alert), "DOCTOR");
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> getHistory(
            Long id,
            Authentication auth) {

        String role = role(auth);

        if (!Set.of("DOCTOR", "NURSE").contains(role)) {
            throw denied();
        }

        RedFlagAlert alert = alerts.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Alert not found"
                        )
                );

        verifyAccess(alert, auth);

        return activities.findByAlertIdOrderByCreatedAtAsc(id)
                .stream()
                .map(a -> new ActivityResponse(
                        a.getId(),
                        a.getAction(),
                        a.getPerformedBy(),
                        a.getNotes(),
                        a.getCreatedAt()
                ))
                .toList();
    }

    public void escalateOverdueAlerts() {

        LocalDateTime now = LocalDateTime.now();

        List<Long> overdueIds = alerts
                .findByStatusInAndEscalationDueAtLessThanEqual(
                        List.of("OPEN", "ACKNOWLEDGED"),
                        now
                )
                .stream()
                .map(RedFlagAlert::getId)
                .sorted()
                .toList();

        for (Long id : overdueIds) {

            RedFlagAlert alert = lockAlert(id);

            if (!Set.of("OPEN", "ACKNOWLEDGED")
                    .contains(alert.getStatus())) {
                continue;
            }

            if (alert.getEscalationDueAt().isAfter(now)) {
                continue;
            }

            alert.setStatus("ESCALATED");
            alert.setEscalatedAt(now);

            alerts.save(alert);

            recordActivity(
                    alert,
                    "ESCALATED",
                    "SYSTEM",
                    "Alert remains unresolved after escalation deadline"
            );
        }
    }
}
