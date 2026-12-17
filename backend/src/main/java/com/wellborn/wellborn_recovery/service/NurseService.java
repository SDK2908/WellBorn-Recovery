
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class NurseService {

    private final NurseRepository nurseRepository;
    private final NurseAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final MotherRepository motherRepository;
    private final ClinicRepository clinicRepository;
    private final RecoveryCheckInRepository checkInRepository;
    private final PasswordEncoder passwordEncoder;

    public NurseService(
            NurseRepository nurseRepository,
            NurseAssignmentRepository assignmentRepository,
            UserRepository userRepository,
            MotherRepository motherRepository,
            ClinicRepository clinicRepository,
            RecoveryCheckInRepository checkInRepository,
            PasswordEncoder passwordEncoder) {

        this.nurseRepository = nurseRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.motherRepository = motherRepository;
        this.clinicRepository = clinicRepository;
        this.checkInRepository = checkInRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Request DTOs

    public record NurseRequest(
            String nurseName,
            String email,
            String phoneNumber,
            String qualification,
            String registrationNumber,
            String username,
            String password
    ) {}

    public record AssignmentRequest(
            Long nurseId,
            Long motherId
    ) {}

    // Response DTOs

    public record NurseResponse(
            Long id,
            String nurseName,
            String email,
            String phoneNumber,
            String qualification,
            String registrationNumber,
            String username,
            String status,
            long assignedPatients
    ) {}

    public record AssignmentResponse(
            Long id,
            Long nurseId,
            String nurseName,
            Long motherId,
            String motherName,
            LocalDateTime assignedAt,
            LocalDateTime endedAt,
            String status
    ) {}

    public record PatientResponse(
            Long id,
            String fullName,
            int age,
            String deliveryDate,
            String deliveryType,
            String recoveryStatus,
            String doctorName
    ) {}

    public record CheckInResponse(
            Long id,
            Long motherId,
            String motherName,
            String checkInDate,
            int painLevel,
            String bleeding,
            int sleepHours,
            String mood,
            double temperature,
            String notes
    ) {}

    public record DashboardResponse(
            long assignedPatients,
            long patientsWithCheckIns,
            long patientsWithoutCheckIns,
            long patientsWithLatestFlags
    ) {}

    // Authorization helpers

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

    private ResponseStatusException conflict(
            String message) {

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

    private User requireUser(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw forbidden();
        }

        User user = userRepository.findByUsername(
                authentication.getName()
        );

        if (user == null) {
            throw forbidden();
        }

        return user;
    }

    private Clinic requireClinic(
            Authentication authentication) {

        if (!hasRole(authentication, "CLINIC")) {
            throw forbidden();
        }

        Clinic clinic = clinicRepository.findByUser(
                requireUser(authentication)
        );

        if (clinic == null) {
            throw forbidden();
        }

        return clinic;
    }

    private Nurse requireNurse(
            Authentication authentication) {

        if (!hasRole(authentication, "NURSE")) {
            throw forbidden();
        }

        Nurse nurse = nurseRepository
                .findByUser(requireUser(authentication))
                .orElseThrow(this::forbidden);

        if (!"ACTIVE".equals(nurse.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Nurse account is inactive"
            );
        }

        return nurse;
    }

    private Nurse findClinicNurse(
            Long nurseId,
            Clinic clinic) {

        return nurseRepository
                .findByIdAndClinicId(
                        nurseId,
                        clinic.getId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Nurse not found in your clinic"
                        ));
    }

    private Mother findClinicMother(
            Long motherId,
            Clinic clinic) {

        Mother mother = motherRepository
                .findById(motherId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient not found"
                        ));

        if (mother.getClinic() == null ||
                !Objects.equals(
                        mother.getClinic().getId(),
                        clinic.getId()
                )) {

            throw forbidden();
        }

        return mother;
    }

    private Mother requireAssignedMother(
            Nurse nurse,
            Long motherId) {

        Mother mother = findClinicMother(
                motherId,
                nurse.getClinic()
        );

        boolean assigned = assignmentRepository
                .existsByNurseIdAndMotherIdAndStatus(
                        nurse.getId(),
                        motherId,
                        "ACTIVE"
                );

        if (!assigned) {
            throw forbidden();
        }

        return mother;
    }

    // Validation

    private String validateText(
            String value,
            String field,
            boolean required) {

        String cleaned =
                value == null ? "" : value.trim();

        if (required && cleaned.isBlank()) {

            throw badRequest(
                    field + " is required"
            );
        }

        if (cleaned.length() > 255) {

            throw badRequest(
                    field + " cannot exceed 255 characters"
            );
        }

        return cleaned;
    }

    private void validatePassword(String password) {

        if (password == null ||
                password.isBlank() ||
                password.length() < 12) {

            throw badRequest(
                    "Password must contain at least 12 characters"
            );
        }

        if (password.getBytes(
                StandardCharsets.UTF_8
        ).length > 72) {

            throw badRequest(
                    "Password exceeds the BCrypt length limit"
            );
        }
    }

    // Response mapping

    private NurseResponse toNurseResponse(
            Nurse nurse) {

        long assignedPatients = assignmentRepository
                .countByNurseIdAndStatus(
                        nurse.getId(),
                        "ACTIVE"
                );

        return new NurseResponse(
                nurse.getId(),
                nurse.getNurseName(),
                nurse.getEmail(),
                nurse.getPhoneNumber(),
                nurse.getQualification(),
                nurse.getRegistrationNumber(),
                nurse.getUser().getUsername(),
                nurse.getStatus(),
                assignedPatients
        );
    }

    private AssignmentResponse toAssignmentResponse(
            NurseAssignment assignment) {

        return new AssignmentResponse(
                assignment.getId(),
                assignment.getNurse().getId(),
                assignment.getNurse().getNurseName(),
                assignment.getMother().getId(),
                assignment.getMother().getFullName(),
                assignment.getAssignedAt(),
                assignment.getEndedAt(),
                assignment.getStatus()
        );
    }

    private PatientResponse toPatientResponse(
            Mother mother) {

        return new PatientResponse(
                mother.getId(),
                mother.getFullName(),
                mother.getAge(),
                mother.getDeliveryDate(),
                mother.getDeliveryType(),
                mother.getRecoveryStatus(),
                mother.getDoctor() == null
                        ? null
                        : mother.getDoctor().getDoctorName()
        );
    }

    private CheckInResponse toCheckInResponse(
            RecoveryCheckIn checkIn) {

        return new CheckInResponse(
                checkIn.getId(),
                checkIn.getMother().getId(),
                checkIn.getMother().getFullName(),
                checkIn.getCheckInDate(),
                checkIn.getPainLevel(),
                checkIn.getBleeding(),
                checkIn.getSleepHours(),
                checkIn.getMood(),
                checkIn.getTemperature(),
                checkIn.getNotes()
        );
    }

    // Clinic: Register nurse

    public NurseResponse createNurse(
            NurseRequest request,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        if (request == null) {
            throw badRequest("Nurse details are required");
        }

        String name = validateText(
                request.nurseName(),
                "Nurse name",
                true
        );

        String email = validateText(
                request.email(),
                "Email",
                true
        );

        if (!email.matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
        )) {

            throw badRequest("Invalid email address");
        }

        String username = validateText(
                request.username(),
                "Username",
                true
        );

        validatePassword(request.password());

        if (userRepository.findByUsername(username)
                != null) {

            throw conflict("Username already exists");
        }

        User user = new User();

        user.setUsername(username);

        user.setPassword(
                passwordEncoder.encode(
                        request.password()
                )
        );

        user.setRole("NURSE");

        user = userRepository.save(user);

        Nurse nurse = new Nurse();

        nurse.setUser(user);
        nurse.setClinic(clinic);
        nurse.setNurseName(name);
        nurse.setEmail(email);

        nurse.setPhoneNumber(
                validateText(
                        request.phoneNumber(),
                        "Phone number",
                        false
                )
        );

        nurse.setQualification(
                validateText(
                        request.qualification(),
                        "Qualification",
                        true
                )
        );

        nurse.setRegistrationNumber(
                validateText(
                        request.registrationNumber(),
                        "Registration number",
                        true
                )
        );

        nurse.setStatus("ACTIVE");

        return toNurseResponse(
                nurseRepository.save(nurse)
        );
    }

    // Clinic: List nurses

    @Transactional(readOnly = true)
    public List<NurseResponse> getClinicNurses(
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        return nurseRepository
                .findByClinicId(clinic.getId())
                .stream()
                .map(this::toNurseResponse)
                .toList();
    }

    // Clinic: Update nurse profile

    public NurseResponse updateNurse(
            Long nurseId,
            NurseRequest request,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        Nurse nurse = findClinicNurse(
                nurseId,
                clinic
        );

        if (request == null) {
            throw badRequest("Nurse details are required");
        }

        nurse.setNurseName(
                validateText(
                        request.nurseName(),
                        "Nurse name",
                        true
                )
        );

        String email = validateText(
                request.email(),
                "Email",
                true
        );

        if (!email.matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
        )) {

            throw badRequest("Invalid email address");
        }

        nurse.setEmail(email);

        nurse.setPhoneNumber(
                validateText(
                        request.phoneNumber(),
                        "Phone number",
                        false
                )
        );

        nurse.setQualification(
                validateText(
                        request.qualification(),
                        "Qualification",
                        true
                )
        );

        nurse.setRegistrationNumber(
                validateText(
                        request.registrationNumber(),
                        "Registration number",
                        true
                )
        );

        // Login credentials cannot be changed
        // through ordinary profile updates.

        return toNurseResponse(
                nurseRepository.save(nurse)
        );
    }

    // Clinic: Activate or deactivate nurse

    public NurseResponse updateNurseStatus(
            Long nurseId,
            String status,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        Nurse nurse = findClinicNurse(
                nurseId,
                clinic
        );

        if (!"ACTIVE".equals(status) &&
                !"INACTIVE".equals(status)) {

            throw badRequest("Invalid nurse status");
        }

        if ("INACTIVE".equals(status)) {

            List<NurseAssignment> assignments =
                    assignmentRepository
                            .findByNurseIdAndStatus(
                                    nurseId,
                                    "ACTIVE"
                            );

            for (NurseAssignment assignment : assignments) {

                assignment.setStatus("ENDED");
                assignment.setEndedAt(LocalDateTime.now());

                assignmentRepository.save(assignment);
            }
        }

        nurse.setStatus(status);

        return toNurseResponse(
                nurseRepository.save(nurse)
        );
    }

    // Clinic: Assign mother to nurse

    public AssignmentResponse assignPatient(
            AssignmentRequest request,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        if (request == null ||
                request.nurseId() == null ||
                request.motherId() == null) {

            throw badRequest(
                    "Nurse and patient are required"
            );
        }

        Nurse nurse = findClinicNurse(
                request.nurseId(),
                clinic
        );

        if (!"ACTIVE".equals(nurse.getStatus())) {

            throw conflict(
                    "Cannot assign patients to an inactive nurse"
            );
        }

        Mother mother = findClinicMother(
                request.motherId(),
                clinic
        );

        boolean alreadyAssigned =
                assignmentRepository
                        .existsByNurseIdAndMotherIdAndStatus(
                                nurse.getId(),
                                mother.getId(),
                                "ACTIVE"
                        );

        if (alreadyAssigned) {

            throw conflict(
                    "Patient is already assigned to this nurse"
            );
        }

        NurseAssignment assignment =
                new NurseAssignment();

        assignment.setNurse(nurse);
        assignment.setMother(mother);
        assignment.setClinic(clinic);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setStatus("ACTIVE");

        return toAssignmentResponse(
                assignmentRepository.save(assignment)
        );
    }

    // Clinic: View assignment history

    @Transactional(readOnly = true)
    public List<AssignmentResponse> getNurseAssignments(
            Long nurseId,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        findClinicNurse(nurseId, clinic);

        return assignmentRepository
                .findByNurseIdOrderByAssignedAtDesc(nurseId)
                .stream()
                .filter(assignment ->
                        Objects.equals(
                                assignment.getClinic().getId(),
                                clinic.getId()
                        ))
                .map(this::toAssignmentResponse)
                .toList();
    }

    // Clinic: End assignment

    public AssignmentResponse endAssignment(
            Long assignmentId,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        NurseAssignment assignment =
                assignmentRepository
                        .findByIdAndClinicId(
                                assignmentId,
                                clinic.getId()
                        )
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Assignment not found"
                                ));

        if ("ENDED".equals(assignment.getStatus())) {

            return toAssignmentResponse(assignment);
        }

        assignment.setStatus("ENDED");
        assignment.setEndedAt(LocalDateTime.now());

        return toAssignmentResponse(
                assignmentRepository.save(assignment)
        );
    }

    // Nurse: Own profile

    @Transactional(readOnly = true)
    public NurseResponse getMyProfile(
            Authentication authentication) {

        return toNurseResponse(
                requireNurse(authentication)
        );
    }

    private List<Mother> assignedMothers(Nurse nurse) {

        return assignmentRepository
                .findByNurseIdAndStatus(
                        nurse.getId(),
                        "ACTIVE"
                )
                .stream()
                .filter(assignment ->
                        Objects.equals(
                                assignment.getClinic().getId(),
                                nurse.getClinic().getId()
                        ))
                .map(NurseAssignment::getMother)
                .filter(mother ->
                        mother.getClinic() != null &&
                                Objects.equals(
                                        mother.getClinic().getId(),
                                        nurse.getClinic().getId()
                                ))
                .distinct()
                .toList();
    }

    // Nurse: Assigned patients

    @Transactional(readOnly = true)
    public List<PatientResponse> getMyPatients(
            Authentication authentication) {

        Nurse nurse = requireNurse(authentication);

        return assignedMothers(nurse)
                .stream()
                .map(this::toPatientResponse)
                .toList();
    }

    // Nurse: Individual patient

    @Transactional(readOnly = true)
    public PatientResponse getPatient(
            Long motherId,
            Authentication authentication) {

        Nurse nurse = requireNurse(authentication);

        Mother mother = requireAssignedMother(
                nurse,
                motherId
        );

        return toPatientResponse(mother);
    }

    private List<RecoveryCheckIn> sortedCheckIns(
            Long motherId) {

        return checkInRepository
                .findByMotherId(motherId)
                .stream()
                .sorted(
                        Comparator.comparing(
                                RecoveryCheckIn::getCheckInDate,
                                Comparator.nullsFirst(
                                        Comparator.naturalOrder()
                                )
                        ).thenComparing(
                                RecoveryCheckIn::getId
                        ).reversed()
                )
                .toList();
    }

    // Nurse: Individual patient's check-ins

    @Transactional(readOnly = true)
    public List<CheckInResponse> getPatientCheckIns(
            Long motherId,
            Authentication authentication) {

        Nurse nurse = requireNurse(authentication);

        requireAssignedMother(nurse, motherId);

        return sortedCheckIns(motherId)
                .stream()
                .map(this::toCheckInResponse)
                .toList();
    }

    // Nurse: All assigned patient check-ins

    @Transactional(readOnly = true)
    public List<CheckInResponse> getMyCheckIns(
            Authentication authentication) {

        Nurse nurse = requireNurse(authentication);

        return assignedMothers(nurse)
                .stream()
                .flatMap(mother ->
                        sortedCheckIns(
                                mother.getId()
                        ).stream())
                .sorted(
                        Comparator.comparing(
                                RecoveryCheckIn::getCheckInDate,
                                Comparator.nullsFirst(
                                        Comparator.naturalOrder()
                                )
                        ).thenComparing(
                                RecoveryCheckIn::getId
                        ).reversed()
                )
                .map(this::toCheckInResponse)
                .toList();
    }

    // Existing check-in screening rules

    private boolean hasFlags(RecoveryCheckIn checkIn) {

        return checkIn.getPainLevel() >= 8
                || checkIn.getTemperature() >= 100.4
                || "Heavy".equalsIgnoreCase(
                checkIn.getBleeding()
        )
                || checkIn.getSleepHours() <= 3
                || "Very Low".equalsIgnoreCase(
                checkIn.getMood()
        );
    }

    // Nurse: Dashboard metrics

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(
            Authentication authentication) {

        Nurse nurse = requireNurse(authentication);

        List<Mother> mothers = assignedMothers(nurse);

        long withCheckIns = 0;
        long withFlags = 0;

        for (Mother mother : mothers) {

            List<RecoveryCheckIn> checkIns =
                    sortedCheckIns(mother.getId());

            if (!checkIns.isEmpty()) {

                withCheckIns++;

                if (hasFlags(checkIns.get(0))) {
                    withFlags++;
                }
            }
        }

        return new DashboardResponse(
                mothers.size(),
                withCheckIns,
                mothers.size() - withCheckIns,
                withFlags
        );
    }
}
