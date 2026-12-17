
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.Authentication;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Service
@Transactional
public class MedicationService {

    private final MedicationRepository medicationRepository;
    private final MedicationLogRepository logRepository;
    private final MotherService motherService;
    private final DoctorService doctorService;

    public MedicationService(
            MedicationRepository medicationRepository,
            MedicationLogRepository logRepository,
            MotherService motherService,
            DoctorService doctorService) {

        this.medicationRepository = medicationRepository;
        this.logRepository = logRepository;
        this.motherService = motherService;
        this.doctorService = doctorService;
    }

    // Request DTOs

    public record PrescriptionRequest(
            Long motherId,
            String medicationName,
            String dosage,
            String frequency,
            LocalDate startDate,
            LocalDate endDate,
            String instructions
    ) {}

    public record DoseRequest(
            LocalDate scheduledDate,
            LocalTime scheduledTime,
            String status,
            String notes
    ) {}

    // Response DTOs

    public record MedicationResponse(
            Long id,
            Long motherId,
            String motherName,
            String doctorName,
            String medicationName,
            String dosage,
            String frequency,
            LocalDate startDate,
            LocalDate endDate,
            String instructions,
            String status,
            long takenCount,
            long missedCount,
            Double adherencePercentage
    ) {}

    public record LogResponse(
            Long id,
            Long medicationId,
            String medicationName,
            LocalDate scheduledDate,
            LocalTime scheduledTime,
            LocalDateTime recordedAt,
            String status,
            String notes
    ) {}

    // Authorization helpers

    private boolean hasRole(
            Authentication authentication,
            String role) {

        return authentication != null &&
                authentication.isAuthenticated() &&
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_" + role));
    }

    private Doctor requireDoctor(
            Authentication authentication) {

        if (!hasRole(authentication, "DOCTOR")) {
            throw forbidden();
        }

        Doctor doctor = doctorService.getLoggedInDoctor(
                authentication.getName()
        );

        if (doctor == null) {
            throw forbidden();
        }

        return doctor;
    }

    private Mother requireMother(
            Authentication authentication) {

        if (!hasRole(authentication, "MOTHER")) {
            throw forbidden();
        }

        return motherService.getLoggedInMother(
                authentication.getName()
        );
    }

    private ResponseStatusException forbidden() {

        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access denied"
        );
    }

    private ResponseStatusException badRequest(
            String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    private Medication findMedication(Long id) {

        return medicationRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Medication not found"
                        )
                );
    }

    private boolean isAssignedDoctor(
            Doctor doctor,
            Mother mother) {

        return mother.getDoctor() != null &&
                Objects.equals(
                        mother.getDoctor().getId(),
                        doctor.getId()
                );
    }

    private void requireMedicationAccess(
            Medication medication,
            Authentication authentication) {

        if (hasRole(authentication, "MOTHER")) {

            Mother mother = requireMother(authentication);

            if (Objects.equals(
                    mother.getId(),
                    medication.getMother().getId())) {

                return;
            }

        } else if (hasRole(authentication, "DOCTOR")) {

            Doctor doctor = requireDoctor(authentication);

            if (isAssignedDoctor(
                    doctor,
                    medication.getMother())) {

                return;
            }
        }

        throw forbidden();
    }

    private String requiredText(
            String value,
            String field,
            int maxLength) {

        if (value == null || value.isBlank()) {
            throw badRequest(field + " is required");
        }

        String cleaned = value.trim();

        if (cleaned.length() > maxLength) {

            throw badRequest(
                    field + " exceeds maximum length"
            );
        }

        return cleaned;
    }

    private String optionalText(
            String value,
            int maxLength) {

        if (value == null) {
            return null;
        }

        if (value.length() > maxLength) {
            throw badRequest("Text exceeds maximum length");
        }

        return value.trim();
    }

    // Convert entities into safe API responses

    private MedicationResponse toResponse(
            Medication medication) {

        long taken = logRepository
                .countByMedicationIdAndStatus(
                        medication.getId(),
                        "TAKEN"
                );

        long missed = logRepository
                .countByMedicationIdAndStatus(
                        medication.getId(),
                        "MISSED"
                );

        long total = taken + missed;

        Double adherence = total == 0
                ? null
                : Math.round(
                taken * 1000.0 / total
        ) / 10.0;

        String status = medication.getStatus();

        if ("ACTIVE".equals(status)) {

            if (medication.getEndDate() != null &&
                    medication.getEndDate()
                            .isBefore(LocalDate.now())) {

                status = "ENDED";

            } else if (medication.getStartDate()
                    .isAfter(LocalDate.now())) {

                status = "SCHEDULED";
            }
        }

        return new MedicationResponse(
                medication.getId(),
                medication.getMother().getId(),
                medication.getMother().getFullName(),
                medication.getDoctor().getDoctorName(),
                medication.getMedicationName(),
                medication.getDosage(),
                medication.getFrequency(),
                medication.getStartDate(),
                medication.getEndDate(),
                medication.getInstructions(),
                status,
                taken,
                missed,
                adherence
        );
    }

    private LogResponse toLogResponse(
            MedicationLog log) {

        return new LogResponse(
                log.getId(),
                log.getMedication().getId(),
                log.getMedication().getMedicationName(),
                log.getScheduledDate(),
                log.getScheduledTime(),
                log.getRecordedAt(),
                log.getStatus(),
                log.getNotes()
        );
    }

    // Doctor: create prescription

    public MedicationResponse prescribe(
            PrescriptionRequest request,
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        if (request.motherId() == null) {
            throw badRequest("Select a patient");
        }

        Mother mother = motherService
                .getMotherById(request.motherId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient not found"
                        )
                );

        if (!isAssignedDoctor(doctor, mother)) {
            throw forbidden();
        }

        if (request.startDate() == null) {
            throw badRequest("Start date is required");
        }

        if (request.endDate() != null &&
                request.endDate()
                        .isBefore(request.startDate())) {

            throw badRequest(
                    "End date cannot precede start date"
            );
        }

        Medication medication = new Medication();

        medication.setMother(mother);
        medication.setDoctor(doctor);

        medication.setMedicationName(
                requiredText(
                        request.medicationName(),
                        "Medication name",
                        255
                )
        );

        medication.setDosage(
                requiredText(
                        request.dosage(),
                        "Dosage",
                        255
                )
        );

        medication.setFrequency(
                requiredText(
                        request.frequency(),
                        "Frequency",
                        255
                )
        );

        medication.setStartDate(request.startDate());
        medication.setEndDate(request.endDate());

        medication.setInstructions(
                optionalText(
                        request.instructions(),
                        2000
                )
        );

        medication.setStatus("ACTIVE");

        return toResponse(
                medicationRepository.save(medication)
        );
    }

    // Mother: view own prescriptions

    @Transactional(readOnly = true)
    public List<MedicationResponse> getMyMedications(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return medicationRepository
                .findByMotherIdOrderByStartDateDesc(
                        mother.getId()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Doctor: view assigned patients' prescriptions

    @Transactional(readOnly = true)
    public List<MedicationResponse> getDoctorMedications(
            Authentication authentication) {

        requireDoctor(authentication);

        return motherService
                .getLoggedInDoctorMothers(
                        authentication.getName()
                )
                .stream()
                .flatMap(mother ->
                        medicationRepository
                                .findByMotherIdOrderByStartDateDesc(
                                        mother.getId()
                                )
                                .stream()
                )
                .map(this::toResponse)
                .toList();
    }

    // Doctor: view a specific patient's prescriptions

    @Transactional(readOnly = true)
    public List<MedicationResponse> getPatientMedications(
            Long motherId,
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        Mother mother = motherService
                .getMotherById(motherId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient not found"
                        )
                );

        if (!isAssignedDoctor(doctor, mother)) {
            throw forbidden();
        }

        return medicationRepository
                .findByMotherIdOrderByStartDateDesc(
                        motherId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // View one prescription

    @Transactional(readOnly = true)
    public MedicationResponse getMedication(
            Long medicationId,
            Authentication authentication) {

        Medication medication =
                findMedication(medicationId);

        requireMedicationAccess(
                medication,
                authentication
        );

        return toResponse(medication);
    }

    // Doctor: discontinue without deleting history

    public MedicationResponse discontinue(
            Long medicationId,
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        Medication medication =
                findMedication(medicationId);

        if (!isAssignedDoctor(
                doctor,
                medication.getMother())) {

            throw forbidden();
        }

        medication.setStatus("DISCONTINUED");

        return toResponse(
                medicationRepository.save(medication)
        );
    }

    // Mother: record a taken or missed dose

    public LogResponse recordDose(
            Long medicationId,
            DoseRequest request,
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        Medication medication =
                findMedication(medicationId);

        if (!Objects.equals(
                mother.getId(),
                medication.getMother().getId())) {

            throw forbidden();
        }

        if (!"ACTIVE".equals(medication.getStatus())) {

            throw badRequest(
                    "This prescription is not active"
            );
        }

        if (request.scheduledDate() == null ||
                request.scheduledTime() == null) {

            throw badRequest(
                    "Scheduled date and time are required"
            );
        }

        if (request.status() == null ||
                !Set.of("TAKEN", "MISSED")
                        .contains(request.status())) {

            throw badRequest(
                    "Status must be TAKEN or MISSED"
            );
        }

        LocalDate date = request.scheduledDate();

        LocalTime time = request.scheduledTime()
                .withSecond(0)
                .withNano(0);

        LocalDateTime scheduled =
                LocalDateTime.of(date, time);

        LocalDateTime now = LocalDateTime.now();

        if (scheduled.isAfter(now)) {

            throw badRequest(
                    "Future doses cannot be recorded"
            );
        }

        if (date.isBefore(medication.getStartDate())) {

            throw badRequest(
                    "Dose date precedes prescription start"
            );
        }

        if (medication.getEndDate() != null &&
                date.isAfter(medication.getEndDate())) {

            throw badRequest(
                    "Dose date exceeds prescription end"
            );
        }

        if (logRepository
                .findByMedicationIdAndScheduledDateAndScheduledTime(
                        medicationId,
                        date,
                        time
                )
                .isPresent()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This dose has already been recorded"
            );
        }

        MedicationLog log = new MedicationLog();

        log.setMedication(medication);
        log.setScheduledDate(date);
        log.setScheduledTime(time);
        log.setRecordedAt(now);
        log.setStatus(request.status());

        log.setNotes(
                optionalText(request.notes(), 1000)
        );

        try {

            return toLogResponse(
                    logRepository.saveAndFlush(log)
            );

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Unable to save dose record due to a data conflict"
            );
        }
    }

    // Mother or assigned doctor: view dose history

    @Transactional(readOnly = true)
    public List<LogResponse> getMedicationLogs(
            Long medicationId,
            Authentication authentication) {

        Medication medication =
                findMedication(medicationId);

        requireMedicationAccess(
                medication,
                authentication
        );

        return logRepository
                .findByMedicationIdOrderByScheduledDateDescScheduledTimeDesc(
                        medicationId
                )
                .stream()
                .map(this::toLogResponse)
                .toList();
    }

    // Mother: view complete medication history

    @Transactional(readOnly = true)
    public List<LogResponse> getMyLogs(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return logRepository
                .findByMedicationMotherIdOrderByScheduledDateDescScheduledTimeDesc(
                        mother.getId()
                )
                .stream()
                .map(this::toLogResponse)
                .toList();
    }
}
