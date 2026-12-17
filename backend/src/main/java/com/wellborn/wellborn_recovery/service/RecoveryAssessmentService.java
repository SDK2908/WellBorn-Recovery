
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
@Transactional
public class RecoveryAssessmentService {

    private final RecoveryAssessmentRepository assessmentRepository;
    private final MotherRepository motherRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;

    public RecoveryAssessmentService(
            RecoveryAssessmentRepository assessmentRepository,
            MotherRepository motherRepository,
            UserRepository userRepository,
            DoctorRepository doctorRepository) {

        this.assessmentRepository = assessmentRepository;
        this.motherRepository = motherRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
    }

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

    private ResponseStatusException forbidden() {

        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access to this assessment is denied"
        );
    }

    private ResponseStatusException badRequest(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }

    private User requireUser(Authentication authentication) {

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

    private Doctor requireDoctor(
            Authentication authentication) {

        if (!hasRole(authentication, "DOCTOR")) {
            throw forbidden();
        }

        Doctor doctor = doctorRepository.findByUser(
                requireUser(authentication)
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

        return motherRepository
                .findByUser(requireUser(authentication))
                .orElseThrow(this::forbidden);
    }

    private Mother findMother(Long motherId) {

        return motherRepository.findById(motherId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Patient not found"
                        ));
    }

    private RecoveryAssessment findAssessment(Long id) {

        return assessmentRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assessment not found"
                        ));
    }

    private void requireAssignedDoctor(
            Mother mother,
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        if (mother == null ||
                mother.getDoctor() == null ||
                !Objects.equals(
                        mother.getDoctor().getId(),
                        doctor.getId()
                )) {

            throw forbidden();
        }
    }

    private void requirePatientAccess(
            Mother mother,
            Authentication authentication) {

        if (mother == null) {
            throw forbidden();
        }

        if (hasRole(authentication, "DOCTOR")) {

            requireAssignedDoctor(mother, authentication);
            return;
        }

        if (hasRole(authentication, "MOTHER")) {

            Mother loggedInMother =
                    requireMother(authentication);

            if (Objects.equals(
                    loggedInMother.getId(),
                    mother.getId()
            )) {
                return;
            }
        }

        throw forbidden();
    }

    // Input validation

    private String requiredText(
            String value,
            String field) {

        if (value == null || value.isBlank()) {

            throw badRequest(field + " is required");
        }

        String cleaned = value.trim();

        if (cleaned.length() > 255) {

            throw badRequest(
                    field + " must not exceed 255 characters"
            );
        }

        return cleaned;
    }

    private void validateAssessment(
            RecoveryAssessment assessment) {

        if (assessment == null) {
            throw badRequest("Assessment is required");
        }

        String date = assessment.getAssessmentDate();

        if (date == null || date.isBlank()) {
            throw badRequest("Assessment date is required");
        }

        try {

            LocalDate assessmentDate = LocalDate.parse(date);

            if (assessmentDate.isAfter(LocalDate.now())) {

                throw badRequest(
                        "Assessment date cannot be in the future"
                );
            }

        } catch (DateTimeParseException exception) {

            throw badRequest("Invalid assessment date");
        }

        assessment.setPhysicalRecovery(
                requiredText(
                        assessment.getPhysicalRecovery(),
                        "Physical recovery"
                )
        );

        assessment.setMentalWellbeing(
                requiredText(
                        assessment.getMentalWellbeing(),
                        "Mental wellbeing"
                )
        );

        assessment.setWoundHealing(
                requiredText(
                        assessment.getWoundHealing(),
                        "Wound healing"
                )
        );

        assessment.setBreastfeedingStatus(
                requiredText(
                        assessment.getBreastfeedingStatus(),
                        "Breastfeeding status"
                )
        );

        assessment.setOverallRecovery(
                requiredText(
                        assessment.getOverallRecovery(),
                        "Overall recovery"
                )
        );

        String remarks = assessment.getRemarks();

        if (remarks != null && remarks.length() > 255) {

            throw badRequest(
                    "Remarks must not exceed 255 characters"
            );
        }
    }

    private List<RecoveryAssessment> sorted(
            List<RecoveryAssessment> assessments) {

        return assessments.stream()
                .sorted(
                        Comparator.comparing(
                                        RecoveryAssessment::getAssessmentDate,
                                        Comparator.nullsFirst(
                                                Comparator.naturalOrder()
                                        )
                                )
                                .thenComparing(
                                        RecoveryAssessment::getId
                                )
                                .reversed()
                )
                .toList();
    }

    // Doctor: create assessment

    public RecoveryAssessment saveAssessment(
            Long motherId,
            RecoveryAssessment assessment,
            Authentication authentication) {

        requireDoctor(authentication);

        Mother mother = findMother(motherId);

        requireAssignedDoctor(mother, authentication);

        validateAssessment(assessment);

        RecoveryAssessment record =
                new RecoveryAssessment();

        record.setMother(mother);

        copyFields(assessment, record);

        return assessmentRepository.save(record);
    }

    // Scoped assessment listing

    @Transactional(readOnly = true)
    public List<RecoveryAssessment> getAccessibleAssessments(
            Authentication authentication) {

        if (hasRole(authentication, "DOCTOR")) {

            return getLoggedInDoctorAssessments(
                    authentication
            );
        }

        if (hasRole(authentication, "MOTHER")) {

            return getLoggedInMotherAssessments(
                    authentication
            );
        }

        throw forbidden();
    }

    @Transactional(readOnly = true)
    public RecoveryAssessment getAssessment(
            Long id,
            Authentication authentication) {

        RecoveryAssessment assessment =
                findAssessment(id);

        requirePatientAccess(
                assessment.getMother(),
                authentication
        );

        return assessment;
    }

    @Transactional(readOnly = true)
    public List<RecoveryAssessment> getMotherAssessments(
            Long motherId,
            Authentication authentication) {

        Mother mother = findMother(motherId);

        requirePatientAccess(mother, authentication);

        return sorted(
                assessmentRepository.findByMotherId(motherId)
        );
    }

    @Transactional(readOnly = true)
    public List<RecoveryAssessment> getLoggedInMotherAssessments(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return sorted(
                assessmentRepository.findByMotherId(
                        mother.getId()
                )
        );
    }

    @Transactional(readOnly = true)
    public List<RecoveryAssessment> getLoggedInDoctorAssessments(
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        return sorted(
                assessmentRepository.findByMotherDoctor(doctor)
        );
    }

    // Doctor: update existing assessment

    public RecoveryAssessment updateAssessment(
            Long id,
            RecoveryAssessment assessment,
            Authentication authentication) {

        requireDoctor(authentication);

        RecoveryAssessment existing = findAssessment(id);

        requireAssignedDoctor(
                existing.getMother(),
                authentication
        );

        validateAssessment(assessment);

        copyFields(assessment, existing);

        return assessmentRepository.save(existing);
    }

    private void copyFields(
            RecoveryAssessment source,
            RecoveryAssessment target) {

        target.setAssessmentDate(
                source.getAssessmentDate()
        );

        target.setPhysicalRecovery(
                source.getPhysicalRecovery()
        );

        target.setMentalWellbeing(
                source.getMentalWellbeing()
        );

        target.setWoundHealing(
                source.getWoundHealing()
        );

        target.setBreastfeedingStatus(
                source.getBreastfeedingStatus()
        );

        target.setOverallRecovery(
                source.getOverallRecovery()
        );

        target.setRemarks(
                source.getRemarks()
        );
    }
}
