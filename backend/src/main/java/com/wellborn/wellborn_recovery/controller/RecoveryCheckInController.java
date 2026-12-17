
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.RecoveryCheckIn;
import com.wellborn.wellborn_recovery.entity.Mother;
import com.wellborn.wellborn_recovery.service.RecoveryCheckInService;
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
@RequestMapping("/checkin")
public class RecoveryCheckInController {

    @Autowired
    private RecoveryCheckInService recoveryCheckInService;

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

    @PostMapping("/{motherId}")
    public RecoveryCheckIn saveCheckIn(
            @PathVariable Long motherId,
            @RequestBody RecoveryCheckIn checkIn,
            Authentication authentication) {

        requireRole(authentication, "MOTHER");

        Mother mother = motherService.getLoggedInMother(
                authentication.getName()
        );

        if (!Objects.equals(mother.getId(), motherId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only submit your own check-ins"
            );
        }

        return recoveryCheckInService.saveCheckIn(
                mother.getId(),
                checkIn
        );
    }

    @GetMapping
    public List<RecoveryCheckIn> getAllCheckIns(
            Authentication authentication) {

        if (hasRole(authentication, "MOTHER")) {
            return recoveryCheckInService
                    .getLoggedInMotherCheckIns(
                            authentication.getName()
                    );
        }

        if (hasRole(authentication, "DOCTOR")) {
            return recoveryCheckInService
                    .getDoctorCheckIns(
                            authentication.getName()
                    );
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Access denied"
        );
    }

    @GetMapping("/{id}")
    public RecoveryCheckIn getCheckIn(
            @PathVariable Long id,
            Authentication authentication) {

        return getAllCheckIns(authentication)
                .stream()
                .filter(checkIn ->
                        Objects.equals(checkIn.getId(), id)
                )
                .findFirst()
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Check-in not found"
                        )
                );
    }

    @GetMapping("/mother/{motherId}")
    public List<RecoveryCheckIn> getMotherCheckIns(
            @PathVariable Long motherId,
            Authentication authentication) {

        return getAllCheckIns(authentication)
                .stream()
                .filter(checkIn ->
                        checkIn.getMother() != null &&
                                Objects.equals(
                                        checkIn.getMother().getId(),
                                        motherId
                                )
                )
                .toList();
    }

    @DeleteMapping("/{id}")
    public String deleteCheckIn(
            @PathVariable Long id,
            Authentication authentication) {

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Clinical check-in records cannot be deleted"
        );
    }

    @GetMapping("/my")
    public List<RecoveryCheckIn> getLoggedInMotherCheckIns(
            Authentication authentication) {

        requireRole(authentication, "MOTHER");

        return recoveryCheckInService
                .getLoggedInMotherCheckIns(
                        authentication.getName()
                );
    }

    @GetMapping("/my/latest")
    public RecoveryCheckIn getLatestCheckIn(
            Authentication authentication) {

        requireRole(authentication, "MOTHER");

        return recoveryCheckInService
                .getLatestLoggedInMotherCheckIn(
                        authentication.getName()
                );
    }

    @GetMapping("/doctor")
    public List<RecoveryCheckIn> getDoctorCheckIns(
            Authentication authentication) {

        requireRole(authentication, "DOCTOR");

        return recoveryCheckInService
                .getDoctorCheckIns(
                        authentication.getName()
                );
    }
}
