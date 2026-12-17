
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.Appointment;
import com.wellborn.wellborn_recovery.service.AppointmentService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/appointment")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(
            AppointmentService appointmentService) {

        this.appointmentService = appointmentService;
    }

    public record StatusRequest(String status) {}

    @PostMapping("/{motherId}/{doctorId}")
    @ResponseStatus(HttpStatus.CREATED)
    public Appointment bookAppointment(
            @PathVariable Long motherId,
            @PathVariable Long doctorId,
            @RequestBody Appointment appointment,
            Authentication authentication) {

        return appointmentService.bookAppointment(
                motherId,
                doctorId,
                appointment,
                authentication
        );
    }

    @GetMapping
    public List<Appointment> getAllAppointments(
            Authentication authentication) {

        return appointmentService.getAccessibleAppointments(
                authentication
        );
    }

    @GetMapping("/{id}")
    public Appointment getAppointment(
            @PathVariable Long id,
            Authentication authentication) {

        return appointmentService.getAppointment(
                id,
                authentication
        );
    }

    @GetMapping("/mother/{motherId}")
    public List<Appointment> getMotherAppointments(
            @PathVariable Long motherId,
            Authentication authentication) {

        return appointmentService.getMotherAppointments(
                motherId,
                authentication
        );
    }

    @GetMapping("/my")
    public List<Appointment> getLoggedInMotherAppointments(
            Authentication authentication) {

        return appointmentService
                .getLoggedInMotherAppointments(
                        authentication
                );
    }

    @GetMapping("/doctor")
    public List<Appointment> getLoggedInDoctorAppointments(
            Authentication authentication) {

        return appointmentService
                .getLoggedInDoctorAppointments(
                        authentication
                );
    }

    @GetMapping("/clinic")
    public List<Appointment> getClinicAppointments(
            Authentication authentication) {

        boolean isClinic = authentication != null
                && authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_CLINIC"));

        if (!isClinic) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Clinic access required"
            );
        }

        return appointmentService.getClinicAppointments(
                authentication.getName()
        );
    }

    @PutMapping("/{id}")
    public Appointment updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment appointment,
            Authentication authentication) {

        return appointmentService.updateAppointment(
                id,
                appointment,
                authentication
        );
    }

    @PatchMapping("/{id}/status")
    public Appointment updateStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request,
            Authentication authentication) {

        return appointmentService.updateStatus(
                id,
                request.status(),
                authentication
        );
    }

    @DeleteMapping("/{id}")
    public void deleteAppointment(@PathVariable Long id) {

        throw new ResponseStatusException(
                HttpStatus.METHOD_NOT_ALLOWED,
                "Cancel appointments instead of deleting them"
        );
    }
}
