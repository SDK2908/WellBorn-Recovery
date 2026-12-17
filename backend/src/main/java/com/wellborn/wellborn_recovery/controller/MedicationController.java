
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.MedicationService;
import com.wellborn.wellborn_recovery.service.MedicationService.*;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/medication")
@CrossOrigin(origins = "http://localhost:3000")
public class MedicationController {

    private final MedicationService medicationService;

    public MedicationController(
            MedicationService medicationService) {

        this.medicationService = medicationService;
    }

    // Doctor: prescribe medication

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MedicationResponse prescribe(
            @RequestBody PrescriptionRequest request,
            Authentication authentication) {

        return medicationService.prescribe(
                request,
                authentication
        );
    }

    // Mother: view prescriptions

    @GetMapping("/my")
    public List<MedicationResponse> getMyMedications(
            Authentication authentication) {

        return medicationService.getMyMedications(
                authentication
        );
    }

    // Doctor: view assigned patients' prescriptions

    @GetMapping("/doctor")
    public List<MedicationResponse> getDoctorMedications(
            Authentication authentication) {

        return medicationService.getDoctorMedications(
                authentication
        );
    }

    // Doctor: view prescriptions for one patient

    @GetMapping("/mother/{motherId}")
    public List<MedicationResponse> getPatientMedications(
            @PathVariable Long motherId,
            Authentication authentication) {

        return medicationService.getPatientMedications(
                motherId,
                authentication
        );
    }

    // View prescription details

    @GetMapping("/{medicationId}")
    public MedicationResponse getMedication(
            @PathVariable Long medicationId,
            Authentication authentication) {

        return medicationService.getMedication(
                medicationId,
                authentication
        );
    }

    // Doctor: discontinue prescription

    @PatchMapping("/{medicationId}/discontinue")
    public MedicationResponse discontinue(
            @PathVariable Long medicationId,
            Authentication authentication) {

        return medicationService.discontinue(
                medicationId,
                authentication
        );
    }

    // Mother: record medication adherence

    @PostMapping("/{medicationId}/log")
    @ResponseStatus(HttpStatus.CREATED)
    public LogResponse recordDose(
            @PathVariable Long medicationId,
            @RequestBody DoseRequest request,
            Authentication authentication) {

        return medicationService.recordDose(
                medicationId,
                request,
                authentication
        );
    }

    // Mother or doctor: view prescription dose history

    @GetMapping("/{medicationId}/logs")
    public List<LogResponse> getMedicationLogs(
            @PathVariable Long medicationId,
            Authentication authentication) {

        return medicationService.getMedicationLogs(
                medicationId,
                authentication
        );
    }

    // Mother: complete medication history

    @GetMapping("/my/logs")
    public List<LogResponse> getMyLogs(
            Authentication authentication) {

        return medicationService.getMyLogs(
                authentication
        );
    }
}
