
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
public class CarePlanService {

    private final CarePlanRepository carePlanRepository;
    private final MotherRepository motherRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;

    public CarePlanService(
            CarePlanRepository carePlanRepository,
            MotherRepository motherRepository,
            UserRepository userRepository,
            DoctorRepository doctorRepository) {

        this.carePlanRepository = carePlanRepository;
        this.motherRepository = motherRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
    }

    private ResponseStatusException forbidden() {
        return new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access to this care plan is denied"
        );
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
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

    private Doctor requireDoctor(Authentication authentication) {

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

    private Mother requireMother(Authentication authentication) {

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

    private CarePlan findCarePlan(Long id) {

        return carePlanRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Care plan not found"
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
                    mother.getId(),
                    loggedInMother.getId()
            )) {
                return;
            }
        }

        throw forbidden();
    }

    private String validateText(
            String value,
            String field,
            int maxLength,
            boolean required) {

        String cleaned =
                value == null ? "" : value.trim();

        if (required && cleaned.isBlank()) {
            throw badRequest(field + " is required");
        }

        if (cleaned.length() > maxLength) {

            throw badRequest(
                    field + " cannot exceed "
                            + maxLength + " characters"
            );
        }

        return cleaned;
    }

    private String normalizeStatus(String status) {

        if (status == null) {
            throw badRequest("Care plan status is required");
        }

        return switch (status.trim().toLowerCase(
                java.util.Locale.ROOT)) {

            case "active" -> "Active";
            case "completed" -> "Completed";
            case "cancelled", "canceled" -> "Cancelled";

            default -> throw badRequest(
                    "Invalid care plan status"
            );
        };
    }

    private void validateCarePlan(
            CarePlan plan,
            boolean creating) {

        if (plan == null) {
            throw badRequest("Care plan is required");
        }

        plan.setPlanTitle(
                validateText(
                        plan.getPlanTitle(),
                        "Plan title",
                        255,
                        true
                )
        );

        plan.setExercisePlan(
                validateText(
                        plan.getExercisePlan(),
                        "Exercise plan",
                        1000,
                        false
                )
        );

        plan.setNutritionPlan(
                validateText(
                        plan.getNutritionPlan(),
                        "Nutrition plan",
                        1000,
                        false
                )
        );

        plan.setMedicationPlan(
                validateText(
                        plan.getMedicationPlan(),
                        "Medication guidance",
                        1000,
                        false
                )
        );

        plan.setLifestyleRecommendations(
                validateText(
                        plan.getLifestyleRecommendations(),
                        "Lifestyle recommendations",
                        1000,
                        false
                )
        );

        if (plan.getExercisePlan().isBlank()
                && plan.getNutritionPlan().isBlank()
                && plan.getMedicationPlan().isBlank()
                && plan.getLifestyleRecommendations().isBlank()) {

            throw badRequest(
                    "Enter at least one care plan instruction"
            );
        }

        String followUp = plan.getNextFollowUpDate();

        if (followUp != null && !followUp.isBlank()) {

            try {

                LocalDate date =
                        LocalDate.parse(followUp);

                if (creating &&
                        date.isBefore(LocalDate.now())) {

                    throw badRequest(
                            "Follow-up date cannot be in the past"
                    );
                }

            } catch (DateTimeParseException exception) {

                throw badRequest(
                        "Invalid follow-up date"
                );
            }

        } else {

            plan.setNextFollowUpDate(null);
        }

        if (creating) {

            plan.setStatus("Active");

        } else {

            plan.setStatus(
                    normalizeStatus(plan.getStatus())
            );
        }
    }

    private void copyFields(
            CarePlan source,
            CarePlan target) {

        target.setPlanTitle(
                source.getPlanTitle()
        );

        target.setExercisePlan(
                source.getExercisePlan()
        );

        target.setNutritionPlan(
                source.getNutritionPlan()
        );

        target.setMedicationPlan(
                source.getMedicationPlan()
        );

        target.setLifestyleRecommendations(
                source.getLifestyleRecommendations()
        );

        target.setNextFollowUpDate(
                source.getNextFollowUpDate()
        );

        target.setStatus(
                source.getStatus()
        );
    }

    private List<CarePlan> sorted(List<CarePlan> plans) {

        return plans.stream()
                .sorted(
                        Comparator.comparing(
                                CarePlan::getId
                        ).reversed()
                )
                .toList();
    }

    // Create care plan

    public CarePlan saveCarePlan(
            Long motherId,
            CarePlan carePlan,
            Authentication authentication) {

        requireDoctor(authentication);

        Mother mother = findMother(motherId);

        requireAssignedDoctor(mother, authentication);

        validateCarePlan(carePlan, true);

        CarePlan newPlan = new CarePlan();

        newPlan.setMother(mother);

        copyFields(carePlan, newPlan);

        return carePlanRepository.save(newPlan);
    }

    // View accessible care plans

    @Transactional(readOnly = true)
    public List<CarePlan> getAccessibleCarePlans(
            Authentication authentication) {

        if (hasRole(authentication, "DOCTOR")) {

            return getLoggedInDoctorCarePlans(authentication);
        }

        if (hasRole(authentication, "MOTHER")) {

            return getLoggedInMotherCarePlans(authentication);
        }

        throw forbidden();
    }

    @Transactional(readOnly = true)
    public CarePlan getCarePlan(
            Long id,
            Authentication authentication) {

        CarePlan plan = findCarePlan(id);

        requirePatientAccess(
                plan.getMother(),
                authentication
        );

        return plan;
    }

    @Transactional(readOnly = true)
    public List<CarePlan> getMotherCarePlans(
            Long motherId,
            Authentication authentication) {

        Mother mother = findMother(motherId);

        requirePatientAccess(mother, authentication);

        return sorted(
                carePlanRepository.findByMother(mother)
        );
    }

    @Transactional(readOnly = true)
    public List<CarePlan> getLoggedInMotherCarePlans(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return sorted(
                carePlanRepository.findByMother(mother)
        );
    }

    @Transactional(readOnly = true)
    public List<CarePlan> getLoggedInDoctorCarePlans(
            Authentication authentication) {

        Doctor doctor = requireDoctor(authentication);

        return sorted(
                carePlanRepository.findByMotherDoctor(doctor)
        );
    }

    // Update care plan

    public CarePlan updateCarePlan(
            Long id,
            CarePlan carePlan,
            Authentication authentication) {

        requireDoctor(authentication);

        CarePlan existing = findCarePlan(id);

        requireAssignedDoctor(
                existing.getMother(),
                authentication
        );

        if (!"Active".equalsIgnoreCase(
                existing.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Only active care plans can be updated"
            );
        }

        validateCarePlan(carePlan, false);

        String newDate = carePlan.getNextFollowUpDate();

        if (newDate != null &&
                !Objects.equals(
                        newDate,
                        existing.getNextFollowUpDate()
                ) &&
                LocalDate.parse(newDate)
                        .isBefore(LocalDate.now())) {

            throw badRequest(
                    "New follow-up date cannot be in the past"
            );
        }

        copyFields(carePlan, existing);

        return carePlanRepository.save(existing);
    }

    // Complete or cancel without deleting clinical history

    public CarePlan updateStatus(
            Long id,
            String status,
            Authentication authentication) {

        requireDoctor(authentication);

        CarePlan existing = findCarePlan(id);

        requireAssignedDoctor(
                existing.getMother(),
                authentication
        );

        String newStatus = normalizeStatus(status);

        if (newStatus.equalsIgnoreCase(
                existing.getStatus())) {

            return existing;
        }

        if (!"Active".equalsIgnoreCase(
                existing.getStatus()) ||
                "Active".equals(newStatus)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Invalid care plan status transition"
            );
        }

        existing.setStatus(newStatus);

        return carePlanRepository.save(existing);
    }
}
