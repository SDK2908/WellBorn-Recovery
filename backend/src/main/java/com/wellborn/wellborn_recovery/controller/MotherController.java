
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.Mother;
import com.wellborn.wellborn_recovery.service.MotherService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/mother")
public class MotherController {

    @Autowired
    private MotherService motherService;

    private boolean hasRole(
            Authentication authentication,
            String role) {

        return authentication != null &&
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_" + role)
                        );
    }

    private void requireRole(
            Authentication authentication,
            String role) {

        if (!hasRole(authentication, role)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access denied"
            );
        }
    }

    @PostMapping("/{clinicId}/{doctorId}")
    public Mother enrollMother(
            @PathVariable Long clinicId,
            @PathVariable Long doctorId,
            @RequestBody Mother mother,
            Authentication authentication) {

        requireRole(authentication, "CLINIC");

        return motherService.enrollMother(
                clinicId,
                doctorId,
                mother,
                authentication.getName()
        );
    }

    @GetMapping
    public List<Mother> getAllMothers(
            Authentication authentication) {

        String username = authentication.getName();

        if (hasRole(authentication, "CLINIC")) {
            return motherService.getClinicMothers(username);
        }

        if (hasRole(authentication, "DOCTOR")) {
            return motherService
                    .getLoggedInDoctorMothers(username);
        }

        if (hasRole(authentication, "MOTHER")) {
            return List.of(
                    motherService.getLoggedInMother(username)
            );
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access denied"
        );
    }

    @PostMapping("/doctor")
    public Mother addMother(
            @RequestBody Mother mother,
            Authentication authentication) {

        requireRole(authentication, "DOCTOR");

        return motherService.addMother(
                mother,
                authentication.getName()
        );
    }

    @GetMapping("/my")
    public List<Mother> getLoggedInDoctorMothers(
            Authentication authentication) {

        requireRole(authentication, "DOCTOR");

        return motherService.getLoggedInDoctorMothers(
                authentication.getName()
        );
    }

    @GetMapping("/me")
    public Mother getLoggedInMother(
            Authentication authentication) {

        requireRole(authentication, "MOTHER");

        return motherService.getLoggedInMother(
                authentication.getName()
        );
    }

    @GetMapping("/{id}")
    public Mother getMotherById(
            @PathVariable Long id,
            Authentication authentication) {

        return getAllMothers(authentication)
                .stream()
                .filter(mother ->
                        Objects.equals(mother.getId(), id)
                )
                .findFirst()
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mother not found"
                        )
                );
    }

    @GetMapping("/clinic")
    public List<Mother> getClinicMothers(
            Authentication authentication) {

        requireRole(authentication, "CLINIC");

        return motherService.getClinicMothers(
                authentication.getName()
        );
    }
}
