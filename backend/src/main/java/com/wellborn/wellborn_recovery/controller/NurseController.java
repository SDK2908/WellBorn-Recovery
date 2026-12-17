
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.NurseService;
import com.wellborn.wellborn_recovery.service.NurseService.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/nurse")
@CrossOrigin(origins = "http://localhost:3000")
public class NurseController {

    private final NurseService nurseService;

    public NurseController(NurseService nurseService) {

        this.nurseService = nurseService;
    }

    public record StatusRequest(String status) {}

    // ==============================
    // Clinic administrator endpoints
    // ==============================

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NurseResponse createNurse(
            @RequestBody NurseRequest request,
            Authentication authentication) {

        return nurseService.createNurse(
                request,
                authentication
        );
    }

    @GetMapping("/clinic")
    public List<NurseResponse> getClinicNurses(
            Authentication authentication) {

        return nurseService.getClinicNurses(
                authentication
        );
    }

    @PutMapping("/{nurseId}")
    public NurseResponse updateNurse(
            @PathVariable Long nurseId,
            @RequestBody NurseRequest request,
            Authentication authentication) {

        return nurseService.updateNurse(
                nurseId,
                request,
                authentication
        );
    }

    @PatchMapping("/{nurseId}/status")
    public NurseResponse updateNurseStatus(
            @PathVariable Long nurseId,
            @RequestBody StatusRequest request,
            Authentication authentication) {

        return nurseService.updateNurseStatus(
                nurseId,
                request.status(),
                authentication
        );
    }

    @PostMapping("/assignments")
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse assignPatient(
            @RequestBody AssignmentRequest request,
            Authentication authentication) {

        return nurseService.assignPatient(
                request,
                authentication
        );
    }

    @GetMapping("/{nurseId}/assignments")
    public List<AssignmentResponse> getNurseAssignments(
            @PathVariable Long nurseId,
            Authentication authentication) {

        return nurseService.getNurseAssignments(
                nurseId,
                authentication
        );
    }

    @PatchMapping("/assignments/{assignmentId}/end")
    public AssignmentResponse endAssignment(
            @PathVariable Long assignmentId,
            Authentication authentication) {

        return nurseService.endAssignment(
                assignmentId,
                authentication
        );
    }

    // ==============================
    // Nurse portal endpoints
    // ==============================

    @GetMapping("/me")
    public NurseResponse getMyProfile(
            Authentication authentication) {

        return nurseService.getMyProfile(
                authentication
        );
    }

    @GetMapping("/dashboard")
    public DashboardResponse getDashboard(
            Authentication authentication) {

        return nurseService.getDashboard(
                authentication
        );
    }

    @GetMapping("/patients")
    public List<PatientResponse> getMyPatients(
            Authentication authentication) {

        return nurseService.getMyPatients(
                authentication
        );
    }

    @GetMapping("/patients/{motherId}")
    public PatientResponse getPatient(
            @PathVariable Long motherId,
            Authentication authentication) {

        return nurseService.getPatient(
                motherId,
                authentication
        );
    }

    @GetMapping("/patients/{motherId}/checkins")
    public List<CheckInResponse> getPatientCheckIns(
            @PathVariable Long motherId,
            Authentication authentication) {

        return nurseService.getPatientCheckIns(
                motherId,
                authentication
        );
    }

    @GetMapping("/checkins")
    public List<CheckInResponse> getMyCheckIns(
            Authentication authentication) {

        return nurseService.getMyCheckIns(
                authentication
        );
    }
}
