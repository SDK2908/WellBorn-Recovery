
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.*;
import com.wellborn.wellborn_recovery.service.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/clinic")
public class ClinicController {

    @Autowired
    private ClinicService clinicService;

    @Autowired
    private DoctorService doctorService;

    @Autowired
    private MotherService motherService;

    @Autowired
    private AppointmentService appointmentService;

    // Get the currently authenticated clinic
    private Clinic requireClinic(
            Authentication authentication) {

        Clinic clinic = clinicService.getLoggedInClinic(
                authentication.getName()
        );

        if (clinic == null) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic account not found"
            );
        }

        return clinic;
    }

    // Prevent access to another clinic
    private void verifyClinicAccess(
            Long id,
            Authentication authentication) {

        Clinic clinic = requireClinic(authentication);

        if (!Objects.equals(clinic.getId(), id)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Access to this clinic is denied"
            );
        }
    }

    // Clinic creation requires a separate onboarding process
    @PostMapping
    public ResponseEntity<?> saveClinic() {

        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of(
                        "message",
                        "Clinic registration requires authorized onboarding"
                ));
    }

    // Return only the authenticated clinic
    @GetMapping
    public List<Clinic> getAllClinics(
            Authentication authentication) {

        return List.of(requireClinic(authentication));
    }

    @GetMapping("/details/{id}")
    public Clinic getClinicById(
            @PathVariable Long id,
            Authentication authentication) {

        verifyClinicAccess(id, authentication);

        return clinicService.getClinicById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Clinic not found"
                        )
                );
    }

    // Clinic-specific dashboard metrics
    @GetMapping("/metrics")
    public ResponseEntity<?> getClinicMetrics(
            Authentication authentication) {

        requireClinic(authentication);

        String username = authentication.getName();

        return ResponseEntity.ok(
                Map.of(
                        "totalDoctors",
                        doctorService
                                .getClinicDoctors(username)
                                .size(),

                        "totalMothers",
                        motherService
                                .getClinicMothers(username)
                                .size(),

                        "totalAppointments",
                        appointmentService
                                .getClinicAppointments(username)
                                .size(),

                        "totalAlerts", 0,

                        "alertsAvailable", false
                )
        );
    }

    @GetMapping("/doctors")
    public List<Doctor> getClinicDoctors(
            Authentication authentication) {

        requireClinic(authentication);

        return doctorService.getClinicDoctors(
                authentication.getName()
        );
    }

    @GetMapping("/mothers")
    public List<Mother> getClinicMothers(
            Authentication authentication) {

        requireClinic(authentication);

        return motherService.getClinicMothers(
                authentication.getName()
        );
    }

    @GetMapping("/appointments")
    public List<Appointment> getClinicAppointments(
            Authentication authentication) {

        requireClinic(authentication);

        return appointmentService.getClinicAppointments(
                authentication.getName()
        );
    }

    @PutMapping("/{id}")
    public Clinic updateClinic(
            @PathVariable Long id,
            @RequestBody Clinic clinic,
            Authentication authentication) {

        verifyClinicAccess(id, authentication);

        return clinicService.updateClinic(id, clinic);
    }

    @GetMapping("/settings")
    public Clinic getClinicSettings(
            Authentication authentication) {

        return requireClinic(authentication);
    }

    @GetMapping("/me")
    public Clinic getLoggedInClinic(
            Authentication authentication) {

        return requireClinic(authentication);
    }
}
