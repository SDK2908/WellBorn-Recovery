
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.FamilyClinicalService;

import com.wellborn.wellborn_recovery.service.FamilyClinicalService.AppointmentResponse;
import com.wellborn.wellborn_recovery.service.FamilyClinicalService.CarePlanResponse;
import com.wellborn.wellborn_recovery.service.FamilyClinicalService.DashboardResponse;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/family")
@CrossOrigin(origins = "http://localhost:3000")
public class FamilyClinicalController {

    private final FamilyClinicalService clinicalService;

    public FamilyClinicalController(
            FamilyClinicalService clinicalService) {

        this.clinicalService = clinicalService;
    }

    // Family dashboard

    @GetMapping("/dashboard")
    public DashboardResponse getDashboard(
            Authentication authentication) {

        return clinicalService.getDashboard(
                authentication
        );
    }

    // Shared appointments

    @GetMapping("/appointments")
    public List<AppointmentResponse> getAppointments(
            Authentication authentication) {

        return clinicalService.getAppointments(
                authentication
        );
    }

    // Shared care plans

    @GetMapping("/careplans")
    public List<CarePlanResponse> getCarePlans(
            Authentication authentication) {

        return clinicalService.getCarePlans(
                authentication
        );
    }
}
