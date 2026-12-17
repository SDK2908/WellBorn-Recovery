
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Comparator;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class FamilyClinicalService {

    private final FamilyRepository familyRepository;
    private final FamilyConsentRepository consentRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final CarePlanRepository carePlanRepository;

    public FamilyClinicalService(
            FamilyRepository familyRepository,
            FamilyConsentRepository consentRepository,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository,
            CarePlanRepository carePlanRepository) {

        this.familyRepository = familyRepository;
        this.consentRepository = consentRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.carePlanRepository = carePlanRepository;
    }

    // Safe appointment response

    public record AppointmentResponse(
            Long id,
            String appointmentDate,
            String appointmentTime,
            String appointmentType,
            String doctorName,
            String status
    ) {}

    // Safe care plan response

    public record CarePlanResponse(
            Long id,
            String planTitle,
            String exercisePlan,
            String nutritionPlan,
            String lifestyleRecommendations,
            String nextFollowUpDate,
            String status
    ) {}

    // Family dashboard summary

    public record DashboardResponse(
            String familyName,
            String relationship,
            String consentStatus,
            boolean appointmentsAllowed,
            boolean carePlansAllowed,
            Long totalAppointments,
            Long activeCarePlans
    ) {}

    // Verify authenticated family account

    private Family requireFamily(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        boolean isFamily = authentication
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_FAMILY")
                );

        if (!isFamily) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Family access required"
            );
        }

        User user = userRepository.findByUsername(
                authentication.getName()
        );

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User account not found"
            );
        }

        Family family = familyRepository
                .findByUser(user)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.FORBIDDEN,
                                "Family profile not found"
                        )
                );

        if (family.getMother() == null) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Family account is not linked"
            );
        }

        return family;
    }

    // Retrieve current consent

    private FamilyConsent getConsent(Family family) {

        return consentRepository
                .findByFamilyId(family.getId())
                .orElse(null);
    }

    private boolean isConsentActive(
            FamilyConsent consent) {

        return consent != null &&
                "ACTIVE".equals(consent.getStatus());
    }

    private boolean canViewAppointments(
            FamilyConsent consent) {

        return isConsentActive(consent) &&
                consent.isAppointmentsAllowed();
    }

    private boolean canViewCarePlans(
            FamilyConsent consent) {

        return isConsentActive(consent) &&
                consent.isCarePlansAllowed();
    }

    // Family dashboard

    public DashboardResponse getDashboard(
            Authentication authentication) {

        Family family = requireFamily(authentication);

        FamilyConsent consent = getConsent(family);

        boolean appointmentsAllowed =
                canViewAppointments(consent);

        boolean carePlansAllowed =
                canViewCarePlans(consent);

        Long totalAppointments = null;
        Long activeCarePlans = null;

        if (appointmentsAllowed) {

            totalAppointments = (long)
                    appointmentRepository
                            .findByMotherId(
                                    family.getMother().getId()
                            )
                            .size();
        }

        if (carePlansAllowed) {

            activeCarePlans = carePlanRepository
                    .findByMother(family.getMother())
                    .stream()
                    .filter(plan ->
                            "ACTIVE".equalsIgnoreCase(
                                    plan.getStatus()
                            )
                    )
                    .count();
        }

        return new DashboardResponse(
                family.getName(),
                family.getRelationship(),

                consent == null
                        ? "PENDING"
                        : consent.getStatus(),

                appointmentsAllowed,
                carePlansAllowed,
                totalAppointments,
                activeCarePlans
        );
    }

    // Consent-protected appointment access

    public List<AppointmentResponse> getAppointments(
            Authentication authentication) {

        Family family = requireFamily(authentication);

        FamilyConsent consent = getConsent(family);

        if (!canViewAppointments(consent)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Appointment access has not been granted"
            );
        }

        return appointmentRepository
                .findByMotherId(
                        family.getMother().getId()
                )
                .stream()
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
                .map(this::toAppointmentResponse)
                .toList();
    }

    // Consent-protected care plan access

    public List<CarePlanResponse> getCarePlans(
            Authentication authentication) {

        Family family = requireFamily(authentication);

        FamilyConsent consent = getConsent(family);

        if (!canViewCarePlans(consent)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Care plan access has not been granted"
            );
        }

        return carePlanRepository
                .findByMother(family.getMother())
                .stream()
                .sorted(
                        Comparator.comparing(
                                CarePlan::getId
                        ).reversed()
                )
                .map(this::toCarePlanResponse)
                .toList();
    }

    // Safe appointment mapping

    private AppointmentResponse toAppointmentResponse(
            Appointment appointment) {

        return new AppointmentResponse(
                appointment.getId(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getAppointmentType(),

                appointment.getDoctor() == null
                        ? null
                        : appointment.getDoctor()
                        .getDoctorName(),

                appointment.getStatus()
        );
    }

    // Safe care plan mapping

    private CarePlanResponse toCarePlanResponse(
            CarePlan plan) {

        return new CarePlanResponse(
                plan.getId(),
                plan.getPlanTitle(),
                plan.getExercisePlan(),
                plan.getNutritionPlan(),
                plan.getLifestyleRecommendations(),
                plan.getNextFollowUpDate(),
                plan.getStatus()
        );
    }
}
