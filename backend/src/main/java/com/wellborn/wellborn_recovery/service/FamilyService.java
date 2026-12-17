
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
import java.util.List;

@Service
@Transactional
public class FamilyService {

    private final FamilyRepository familyRepository;
    private final FamilyConsentRepository consentRepository;
    private final UserRepository userRepository;
    private final MotherService motherService;
    private final PasswordEncoder passwordEncoder;

    public FamilyService(
            FamilyRepository familyRepository,
            FamilyConsentRepository consentRepository,
            UserRepository userRepository,
            MotherService motherService,
            PasswordEncoder passwordEncoder) {

        this.familyRepository = familyRepository;
        this.consentRepository = consentRepository;
        this.userRepository = userRepository;
        this.motherService = motherService;
        this.passwordEncoder = passwordEncoder;
    }

    // Registration request

    public record FamilyRequest(
            String name,
            String relationship,
            String email,
            String username,
            String password
    ) {}

    // Safe response without passwords or clinical data

    public record FamilyResponse(
            Long id,
            String name,
            String relationship,
            String email,
            String username,
            String consentStatus,
            boolean appointmentsAllowed,
            boolean carePlansAllowed
    ) {}

    private void requireRole(
            Authentication authentication,
            String role) {

        if (authentication == null ||
                !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required"
            );
        }

        boolean allowed = authentication
                .getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_" + role)
                );

        if (!allowed) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access denied"
            );
        }
    }

    private Mother requireMother(
            Authentication authentication) {

        requireRole(authentication, "MOTHER");

        return motherService.getLoggedInMother(
                authentication.getName()
        );
    }

    private Family requireFamily(
            Authentication authentication) {

        requireRole(authentication, "FAMILY");

        User user = userRepository.findByUsername(
                authentication.getName()
        );

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "User account not found"
            );
        }

        Family family = familyRepository.findByUser(user)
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

    private String requiredText(
            String value,
            String field,
            int maxLength) {

        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    field + " is required"
            );
        }

        String cleaned = value.trim();

        if (cleaned.length() > maxLength) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    field + " is too long"
            );
        }

        return cleaned;
    }

    // Register a family member for the logged-in mother

    public FamilyResponse registerFamily(
            FamilyRequest request,
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        if (request == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Registration details are required"
            );
        }

        String name = requiredText(
                request.name(), "Name", 100
        );

        String relationship = requiredText(
                request.relationship(),
                "Relationship",
                100
        );

        String email = requiredText(
                request.email(), "Email", 255
        );

        if (!email.matches(
                "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid email address"
            );
        }

        String username = requiredText(
                request.username(),
                "Username",
                100
        );

        if (!username.matches(
                "^[a-zA-Z0-9._@-]{3,100}$")) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid username"
            );
        }

        String password = request.password();

        if (password == null ||
                password.isBlank() ||
                password.length() < 12 ||
                password.getBytes(
                        StandardCharsets.UTF_8
                ).length > 72) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Password must contain at least 12 characters and not exceed 72 UTF-8 bytes"
            );
        }

        if (userRepository.findByUsername(username) != null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists"
            );
        }

        // Create secure FAMILY user account

        User user = new User();

        user.setUsername(username);
        user.setPassword(
                passwordEncoder.encode(password)
        );
        user.setRole("FAMILY");

        user = userRepository.save(user);

        // Link family member to authenticated mother

        Family family = new Family();

        family.setName(name);
        family.setRelationship(relationship);
        family.setEmail(email);
        family.setUser(user);
        family.setMother(mother);

        family = familyRepository.save(family);

        // Deny clinical access by default

        FamilyConsent consent = new FamilyConsent();

        consent.setFamily(family);
        consent.setStatus("PENDING");
        consent.setAppointmentsAllowed(false);
        consent.setCarePlansAllowed(false);

        consentRepository.save(consent);

        return toResponse(family);
    }

    // Mother's own registered family members

    @Transactional(readOnly = true)
    public List<FamilyResponse> getMyFamilyMembers(
            Authentication authentication) {

        Mother mother = requireMother(authentication);

        return familyRepository
                .findByMotherId(mother.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Logged-in family member's own profile

    @Transactional(readOnly = true)
    public FamilyResponse getMyProfile(
            Authentication authentication) {

        Family family = requireFamily(authentication);

        return toResponse(family);
    }

    private FamilyResponse toResponse(Family family) {

        FamilyConsent consent = consentRepository
                .findByFamilyId(family.getId())
                .orElse(null);

        String status = consent == null
                ? "PENDING"
                : consent.getStatus();

        boolean active = "ACTIVE".equals(status);

        return new FamilyResponse(
                family.getId(),
                family.getName(),
                family.getRelationship(),
                family.getEmail(),

                family.getUser() == null
                        ? null
                        : family.getUser().getUsername(),

                status,

                active && consent != null
                        && consent.isAppointmentsAllowed(),

                active && consent != null
                        && consent.isCarePlansAllowed()
        );
    }
}
