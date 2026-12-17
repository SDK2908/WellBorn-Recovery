
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
@Transactional
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final MotherRepository motherRepository;
    private final DoctorRepository doctorRepository;
    private final ClinicRepository clinicRepository;
    private final UserRepository userRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            MotherRepository motherRepository,
            DoctorRepository doctorRepository,
            ClinicRepository clinicRepository,
            UserRepository userRepository) {

        this.appointmentRepository = appointmentRepository;
        this.motherRepository = motherRepository;
        this.doctorRepository = doctorRepository;
        this.clinicRepository = clinicRepository;
        this.userRepository = userRepository;
    }

    private ResponseStatusException forbidden() {
        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access to this appointment is denied"
        );
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    private ResponseStatusException conflict(String message) {
        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                message
        );
    }

    private boolean hasRole(
            Authentication authentication,
            String role) {

        return authentication != null
                && authentication.isAuthenticated()
                && authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_" + role));
    }

    private User requireUser(String username) {

        User user = userRepository.findByUsername(username);

        if (user == null) {
            throw forbidden();
        }

        return user;
    }

    private Doctor requireDoctor(Authentication authentication) {

        if (!hasRole(authentication, "DOCTOR")) {
            throw forbidden();
        }

        Doctor doctor = doctorRepository.findByUser(
                requireUser(authentication.getName())
        );

        if (doctor == null) {
            throw forbidden();
        }

        return doctor;
    }

    private Mother requireMother(Authentication authentication) {

        if (!hasRole(authentication, "MOTHER")) {
            throw forbidden();
        }

        return motherRepository
                .findByUser(
                        requireUser(authentication.getName())
                )
                .orElseThrow(this::forbidden);
    }

    private Clinic requireClinic(String username) {

        Clinic clinic = clinicRepository.findByUser(
                requireUser(username)
        );

        if (clinic == null) {
            throw forbidden();
        }

        return clinic;
    }

    private Mother findMother(Long id) {

        return motherRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient not found"
                        ));
    }

    private Doctor findDoctor(Long id) {

        return doctorRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Doctor not found"
                        ));
    }

    private Appointment findAppointment(Long id) {

        return appointmentRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Appointment not found"
                        ));
    }

    private boolean belongsToClinic(
            Mother mother,
            Doctor doctor,
            Clinic clinic) {

        return mother != null
                && doctor != null
                && mother.getClinic() != null
                && doctor.getClinic() != null
                && Objects.equals(
                mother.getClinic().getId(),
                clinic.getId()
        )
                && Objects.equals(
                doctor.getClinic().getId(),
                clinic.getId()
        );
    }

    private boolean canRead(
            Appointment appointment,
            Authentication authentication) {

        Mother mother = appointment.getMother();
        Doctor doctor = appointment.getDoctor();

        if (hasRole(authentication, "DOCTOR")) {

            Doctor loggedInDoctor =
                    requireDoctor(authentication);

            return doctor != null
                    && Objects.equals(
                    doctor.getId(),
                    loggedInDoctor.getId()
            )
                    && mother != null
                    && mother.getDoctor() != null
                    && Objects.equals(
                    mother.getDoctor().getId(),
                    loggedInDoctor.getId()
            );
        }

        if (hasRole(authentication, "MOTHER")) {

            Mother loggedInMother =
                    requireMother(authentication);

            return mother != null
                    && Objects.equals(
                    mother.getId(),
                    loggedInMother.getId()
            );
        }

        if (hasRole(authentication, "CLINIC")) {

            Clinic clinic = requireClinic(
                    authentication.getName()
            );

            return belongsToClinic(
                    mother,
                    doctor,
                    clinic
            );
        }

        return false;
    }

    private void requireManagementAccess(
            Appointment appointment,
            Authentication authentication) {

        if ((!hasRole(authentication, "DOCTOR")
                && !hasRole(authentication, "CLINIC"))
                || !canRead(appointment, authentication)) {

            throw forbidden();
        }
    }

    private String validateText(
            String value,
            String field,
            boolean required) {

        String cleaned =
                value == null ? "" : value.trim();

        if (required && cleaned.isBlank()) {
            throw badRequest(field + " is required");
        }

        if (cleaned.length() > 255) {

            throw badRequest(
                    field + " cannot exceed 255 characters"
            );
        }

        return cleaned;
    }

    private LocalDateTime parseSchedule(
            String date,
            String time) {

        if (date == null || time == null) {
            throw badRequest(
                    "Appointment date and time are required"
            );
        }

        try {

            return LocalDateTime.of(
                    LocalDate.parse(date),
                    LocalTime.parse(time)
            ).withSecond(0).withNano(0);

        } catch (DateTimeParseException exception) {

            throw badRequest(
                    "Invalid appointment date or time"
            );
        }
    }

    private String normalizeStatus(String status) {

        if (status == null || status.isBlank()) {
            throw badRequest("Appointment status is required");
        }

        return switch (
                status.trim().toLowerCase(Locale.ROOT)) {

            case "scheduled", "booked" -> "Scheduled";
            case "confirmed" -> "Confirmed";
            case "pending" -> "Pending";
            case "completed" -> "Completed";
            case "cancelled", "canceled" -> "Cancelled";
            case "missed", "no-show", "no show" -> "Missed";

            default -> throw badRequest(
                    "Invalid appointment status"
            );
        };
    }

    private boolean isOpen(Appointment appointment) {

        String status = String.valueOf(
                appointment.getStatus()
        ).trim().toLowerCase(Locale.ROOT);

        return List.of(
                "scheduled",
                "confirmed",
                "pending",
                "booked"
        ).contains(status);
    }

    private boolean occupiesSlot(Appointment appointment) {

        String status = String.valueOf(
                appointment.getStatus()
        ).trim().toLowerCase(Locale.ROOT);

        return !List.of(
                "cancelled",
                "canceled",
                "completed",
                "missed",
                "no-show",
                "no show"
        ).contains(status);
    }

    private boolean sameSlot(
            Appointment existing,
            LocalDateTime requested) {

        try {

            return parseSchedule(
                    existing.getAppointmentDate(),
                    existing.getAppointmentTime()
            ).equals(requested);

        } catch (ResponseStatusException exception) {

            return false;
        }
    }

    private void checkConflicts(
            Mother mother,
            Doctor doctor,
            LocalDateTime requested,
            Long excludedId) {

        boolean doctorConflict = appointmentRepository
                .findByDoctor(doctor)
                .stream()
                .filter(this::occupiesSlot)
                .filter(existing ->
                        !Objects.equals(
                                existing.getId(),
                                excludedId
                        ))
                .anyMatch(existing ->
                        sameSlot(existing, requested));

        if (doctorConflict) {
            throw conflict(
                    "Doctor already has an appointment at this time"
            );
        }

        boolean motherConflict = appointmentRepository
                .findByMotherId(mother.getId())
                .stream()
                .filter(this::occupiesSlot)
                .filter(existing ->
                        !Objects.equals(
                                existing.getId(),
                                excludedId
                        ))
                .anyMatch(existing ->
                        sameSlot(existing, requested));

        if (motherConflict) {
            throw conflict(
                    "Patient already has an appointment at this time"
            );
        }
    }

    private void applySchedule(
            Appointment target,
            Appointment source,
            LocalDateTime schedule) {

        target.setAppointmentDate(
                schedule.toLocalDate().toString()
        );

        target.setAppointmentTime(
                schedule.toLocalTime().toString()
        );

        target.setAppointmentType(
                validateText(
                        source.getAppointmentType(),
                        "Appointment type",
                        true
                )
        );

        target.setNotes(
                validateText(
                        source.getNotes(),
                        "Appointment notes",
                        false
                )
        );
    }

    // Book an appointment

    public Appointment bookAppointment(
            Long motherId,
            Long doctorId,
            Appointment request,
            Authentication authentication) {

        if (!hasRole(authentication, "DOCTOR")
                && !hasRole(authentication, "CLINIC")) {

            throw forbidden();
        }

        Mother mother = findMother(motherId);
        Doctor doctor = findDoctor(doctorId);

        if (mother.getDoctor() == null
                || !Objects.equals(
                mother.getDoctor().getId(),
                doctor.getId()
        )) {

            throw badRequest(
                    "Select the patient's assigned doctor"
            );
        }

        if (doctor.getClinic() == null
                || mother.getClinic() == null
                || !Objects.equals(
                doctor.getClinic().getId(),
                mother.getClinic().getId()
        )) {

            throw forbidden();
        }

        Appointment appointment = new Appointment();

        appointment.setMother(mother);
        appointment.setDoctor(doctor);

        requireManagementAccess(
                appointment,
                authentication
        );

        LocalDateTime schedule = parseSchedule(
                request.getAppointmentDate(),
                request.getAppointmentTime()
        );

        if (!schedule.isAfter(LocalDateTime.now())) {
            throw badRequest(
                    "Appointment must be scheduled in the future"
            );
        }

        checkConflicts(
                mother,
                doctor,
                schedule,
                null
        );

        applySchedule(
                appointment,
                request,
                schedule
        );

        appointment.setStatus("Scheduled");

        return appointmentRepository.save(appointment);
    }

    private List<Appointment> sorted(
            List<Appointment> appointments) {

        return appointments.stream()
                .sorted(
                        Comparator.comparing(
                                Appointment::getAppointmentDate,
                                Comparator.nullsLast(
                                        Comparator.naturalOrder()
                                )
                        ).thenComparing(
                                Appointment::getAppointmentTime,
                                Comparator.nullsLast(
                                        Comparator.naturalOrder()
                                )
                        )
                )
                .toList();
    }

    // Read appointments according to role

    @Transactional(readOnly = true)
    public List<Appointment> getAccessibleAppointments(
            Authentication authentication) {

        if (hasRole(authentication, "DOCTOR")) {

            Doctor doctor = requireDoctor(authentication);

            return sorted(
                    appointmentRepository
                            .findByDoctor(doctor)
                            .stream()
                            .filter(appointment ->
                                    canRead(
                                            appointment,
                                            authentication
                                    ))
                            .toList()
            );
        }

        if (hasRole(authentication, "MOTHER")) {

            Mother mother = requireMother(authentication);

            return sorted(
                    appointmentRepository.findByMotherId(
                            mother.getId()
                    )
            );
        }

        if (hasRole(authentication, "CLINIC")) {

            return getClinicAppointments(
                    authentication.getName()
            );
        }

        throw forbidden();
    }

    @Transactional(readOnly = true)
    public Appointment getAppointment(
            Long id,
            Authentication authentication) {

        Appointment appointment = findAppointment(id);

        if (!canRead(appointment, authentication)) {
            throw forbidden();
        }

        return appointment;
    }

    @Transactional(readOnly = true)
    public List<Appointment> getMotherAppointments(
            Long motherId,
            Authentication authentication) {

        Mother mother = findMother(motherId);

        if (hasRole(authentication, "MOTHER")) {

            if (!Objects.equals(
                    requireMother(authentication).getId(),
                    mother.getId()
            )) {
                throw forbidden();
            }

        } else if (hasRole(authentication, "DOCTOR")) {

            Doctor doctor = requireDoctor(authentication);

            if (mother.getDoctor() == null
                    || !Objects.equals(
                    mother.getDoctor().getId(),
                    doctor.getId()
            )) {
                throw forbidden();
            }

        } else if (hasRole(authentication, "CLINIC")) {

            Clinic clinic = requireClinic(
                    authentication.getName()
            );

            if (mother.getClinic() == null
                    || !Objects.equals(
                    mother.getClinic().getId(),
                    clinic.getId()
            )) {
                throw forbidden();
            }

        } else {

            throw forbidden();
        }

        return sorted(
                appointmentRepository
                        .findByMotherId(motherId)
                        .stream()
                        .filter(appointment ->
                                canRead(
                                        appointment,
                                        authentication
                                ))
                        .toList()
        );
    }

    @Transactional(readOnly = true)
    public List<Appointment> getLoggedInMotherAppointments(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return sorted(
                appointmentRepository.findByMotherId(
                        mother.getId()
                )
        );
    }

    @Transactional(readOnly = true)
    public List<Appointment> getLoggedInDoctorAppointments(
            Authentication authentication) {

        requireDoctor(authentication);

        return getAccessibleAppointments(authentication);
    }

    // Retained for ClinicController compatibility

    @Transactional(readOnly = true)
    public List<Appointment> getClinicAppointments(
            String username) {

        Clinic clinic = requireClinic(username);

        return sorted(
                appointmentRepository
                        .findByDoctorClinic(clinic)
                        .stream()
                        .filter(appointment ->
                                belongsToClinic(
                                        appointment.getMother(),
                                        appointment.getDoctor(),
                                        clinic
                                ))
                        .toList()
        );
    }

    // Update or reschedule an appointment

    public Appointment updateAppointment(
            Long id,
            Appointment request,
            Authentication authentication) {

        Appointment existing = findAppointment(id);

        requireManagementAccess(
                existing,
                authentication
        );

        if (!isOpen(existing)) {
            throw conflict(
                    "Only open appointments can be updated"
            );
        }

        LocalDateTime previous = parseSchedule(
                existing.getAppointmentDate(),
                existing.getAppointmentTime()
        );

        LocalDateTime requested = parseSchedule(
                request.getAppointmentDate(),
                request.getAppointmentTime()
        );

        if (!previous.equals(requested)
                && !requested.isAfter(LocalDateTime.now())) {

            throw badRequest(
                    "Rescheduled appointment must be in the future"
            );
        }

        checkConflicts(
                existing.getMother(),
                existing.getDoctor(),
                requested,
                existing.getId()
        );

        applySchedule(
                existing,
                request,
                requested
        );

        if (!previous.equals(requested)) {
            existing.setStatus("Scheduled");
        }

        return appointmentRepository.save(existing);
    }

    // Confirm, complete, cancel or mark missed

    public Appointment updateStatus(
            Long id,
            String status,
            Authentication authentication) {

        Appointment existing = findAppointment(id);

        requireManagementAccess(
                existing,
                authentication
        );

        String newStatus = normalizeStatus(status);

        if (newStatus.equalsIgnoreCase(
                existing.getStatus())) {

            return existing;
        }

        if (!isOpen(existing)) {
            throw conflict(
                    "Closed appointments cannot be reopened"
            );
        }

        LocalDateTime schedule = parseSchedule(
                existing.getAppointmentDate(),
                existing.getAppointmentTime()
        );

        switch (newStatus) {

            case "Confirmed" -> {

                if (!schedule.isAfter(LocalDateTime.now())) {
                    throw badRequest(
                            "Cannot confirm a past appointment"
                    );
                }
            }

            case "Completed", "Missed" -> {

                if (!hasRole(authentication, "DOCTOR")) {
                    throw forbidden();
                }

                if (schedule.isAfter(LocalDateTime.now())) {
                    throw badRequest(
                            "Appointment has not started yet"
                    );
                }
            }

            case "Cancelled" -> {
                // Doctors and clinic administrators
                // may cancel open appointments.
            }

            default -> throw badRequest(
                    "Unsupported status transition"
            );
        }

        existing.setStatus(newStatus);

        return appointmentRepository.save(existing);
    }
}
