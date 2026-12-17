
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.entity.Family;
import com.wellborn.wellborn_recovery.entity.FamilyConsent;
import com.wellborn.wellborn_recovery.entity.Mother;

import com.wellborn.wellborn_recovery.repository.FamilyRepository;
import com.wellborn.wellborn_recovery.repository.FamilyConsentRepository;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class FamilyConsentService {

    private final FamilyRepository familyRepository;
    private final FamilyConsentRepository consentRepository;
    private final MotherService motherService;

    public FamilyConsentService(
            FamilyRepository familyRepository,
            FamilyConsentRepository consentRepository,
            MotherService motherService) {

        this.familyRepository = familyRepository;
        this.consentRepository = consentRepository;
        this.motherService = motherService;
    }

    // Request DTO

    public record ConsentRequest(
            Boolean appointmentsAllowed,
            Boolean carePlansAllowed
    ) {}

    // Response DTO

    public record ConsentResponse(
            Long familyId,
            String familyName,
            String relationship,
            String status,
            boolean appointmentsAllowed,
            boolean carePlansAllowed,
            LocalDateTime grantedAt,
            LocalDateTime revokedAt,
            LocalDateTime updatedAt
    ) {}

    // Verify authenticated mother

    private Mother requireMother(
            Authentication authentication) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        boolean isMother = authentication
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_MOTHER")
                );

        if (!isMother) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only mothers can manage family consent"
            );
        }

        return motherService.getLoggedInMother(
                authentication.getName()
        );
    }

    // Verify family ownership

    private Family requireOwnedFamily(
            Long familyId,
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return familyRepository
                .findByIdAndMotherId(
                        familyId,
                        mother.getId()
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Family member not found"
                        )
                );
    }

    // Support older family records without consent rows

    private FamilyConsent getOrCreateConsent(
            Family family) {

        return consentRepository
                .findByFamilyId(family.getId())
                .orElseGet(() -> {

                    FamilyConsent consent =
                            new FamilyConsent();

                    consent.setFamily(family);
                    consent.setStatus("PENDING");
                    consent.setAppointmentsAllowed(false);
                    consent.setCarePlansAllowed(false);

                    return consentRepository.save(consent);
                });
    }

    // Get all consent records for logged-in mother

    @Transactional(readOnly = true)
    public List<ConsentResponse> getMyConsents(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return familyRepository
                .findByMotherId(mother.getId())
                .stream()
                .map(family -> {

                    FamilyConsent consent =
                            consentRepository
                                    .findByFamilyId(
                                            family.getId()
                                    )
                                    .orElse(null);

                    return toResponse(family, consent);
                })
                .toList();
    }

    // Get consent for one family member

    @Transactional(readOnly = true)
    public ConsentResponse getConsent(
            Long familyId,
            Authentication authentication) {

        Family family = requireOwnedFamily(
                familyId,
                authentication
        );

        FamilyConsent consent = consentRepository
                .findByFamilyId(family.getId())
                .orElse(null);

        return toResponse(family, consent);
    }

    // Grant or update consent

    public ConsentResponse updateConsent(
            Long familyId,
            ConsentRequest request,
            Authentication authentication) {

        Family family = requireOwnedFamily(
                familyId,
                authentication
        );

        if (request == null ||
                request.appointmentsAllowed() == null ||
                request.carePlansAllowed() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Both consent permissions must be provided"
            );
        }

        boolean appointmentsAllowed =
                request.appointmentsAllowed();

        boolean carePlansAllowed =
                request.carePlansAllowed();

        FamilyConsent consent =
                getOrCreateConsent(family);

        if (!appointmentsAllowed &&
                !carePlansAllowed) {

            applyRevocation(consent);

        } else {

            if (!"ACTIVE".equals(consent.getStatus())) {

                consent.setGrantedAt(
                        LocalDateTime.now()
                );
            }

            consent.setAppointmentsAllowed(
                    appointmentsAllowed
            );

            consent.setCarePlansAllowed(
                    carePlansAllowed
            );

            consent.setStatus("ACTIVE");
            consent.setRevokedAt(null);
        }

        FamilyConsent saved =
                consentRepository.saveAndFlush(consent);

        return toResponse(family, saved);
    }

    // Revoke all permissions

    public ConsentResponse revokeConsent(
            Long familyId,
            Authentication authentication) {

        Family family = requireOwnedFamily(
                familyId,
                authentication
        );

        FamilyConsent consent =
                getOrCreateConsent(family);

        applyRevocation(consent);

        FamilyConsent saved =
                consentRepository.saveAndFlush(consent);

        return toResponse(family, saved);
    }

    private void applyRevocation(
            FamilyConsent consent) {

        consent.setAppointmentsAllowed(false);
        consent.setCarePlansAllowed(false);

        if (!"REVOKED".equals(consent.getStatus())) {

            consent.setRevokedAt(
                    LocalDateTime.now()
            );
        }

        consent.setStatus("REVOKED");
    }

    // Safe response mapping

    private ConsentResponse toResponse(
            Family family,
            FamilyConsent consent) {

        String status = consent == null
                ? "PENDING"
                : consent.getStatus();

        boolean active = "ACTIVE".equals(status);

        return new ConsentResponse(
                family.getId(),
                family.getName(),
                family.getRelationship(),
                status,

                active && consent != null
                        && consent.isAppointmentsAllowed(),

                active && consent != null
                        && consent.isCarePlansAllowed(),

                consent == null
                        ? null
                        : consent.getGrantedAt(),

                consent == null
                        ? null
                        : consent.getRevokedAt(),

                consent == null
                        ? null
                        : consent.getUpdatedAt()
        );
    }
}
