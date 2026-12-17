
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.Doctor;
import com.wellborn.wellborn_recovery.service.DoctorService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Objects;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/doctor")
public class DoctorController {

    @Autowired
    private DoctorService doctorService;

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

    private void requireClinic(
            Authentication authentication) {

        if (!hasRole(authentication, "CLINIC")) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic access required"
            );
        }
    }

    private Doctor verifyClinicDoctor(
            Long id,
            Authentication authentication) {

        requireClinic(authentication);

        return doctorService
                .getClinicDoctors(authentication.getName())
                .stream()
                .filter(doctor ->
                        Objects.equals(doctor.getId(), id)
                )
                .findFirst()
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Doctor not found"
                        )
                );
    }

    @PostMapping
    public Doctor saveDoctor(
            @RequestBody Doctor doctor,
            Authentication authentication) {

        requireClinic(authentication);

        return doctorService.saveDoctor(
                doctor,
                authentication.getName()
        );
    }

    @GetMapping
    public List<Doctor> getAllDoctors(
            Authentication authentication) {

        requireClinic(authentication);

        return doctorService.getClinicDoctors(
                authentication.getName()
        );
    }

    @GetMapping("/me")
    public Doctor getLoggedInDoctor(
            Authentication authentication) {

        if (!hasRole(authentication, "DOCTOR")) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Doctor access required"
            );
        }

        Doctor doctor = doctorService.getLoggedInDoctor(
                authentication.getName()
        );

        if (doctor == null) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Doctor profile not found"
            );
        }

        return doctor;
    }

    @GetMapping("/{id}")
    public Doctor getDoctorById(
            @PathVariable Long id,
            Authentication authentication) {

        if (hasRole(authentication, "DOCTOR")) {

            Doctor doctor =
                    getLoggedInDoctor(authentication);

            if (Objects.equals(doctor.getId(), id)) {
                return doctor;
            }

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access denied"
            );
        }

        return verifyClinicDoctor(id, authentication);
    }

    @PutMapping("/{id}")
    public Doctor updateDoctor(
            @PathVariable Long id,
            @RequestBody Doctor doctor,
            Authentication authentication) {

        verifyClinicDoctor(id, authentication);

        return doctorService.updateDoctor(id, doctor);
    }

    @DeleteMapping("/{id}")
    public String deleteDoctor(
            @PathVariable Long id,
            Authentication authentication) {

        verifyClinicDoctor(id, authentication);

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Doctor removal requires patient reassignment"
        );
    }

    @GetMapping("/clinic")
    public List<Doctor> getClinicDoctors(
            Authentication authentication) {

        requireClinic(authentication);

        return doctorService.getClinicDoctors(
                authentication.getName()
        );
    }
}
