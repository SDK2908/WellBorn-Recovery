
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.RecoveryAssessment;
import com.wellborn.wellborn_recovery.service.RecoveryAssessmentService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/assessment")
public class RecoveryAssessmentController {

    private final RecoveryAssessmentService service;

    public RecoveryAssessmentController(
            RecoveryAssessmentService service) {
        this.service = service;
    }

    @PostMapping("/{motherId}")
    @ResponseStatus(HttpStatus.CREATED)
    public RecoveryAssessment saveAssessment(
            @PathVariable Long motherId,
            @RequestBody RecoveryAssessment assessment,
            Authentication authentication) {

        return service.saveAssessment(
                motherId, assessment, authentication
        );
    }

    @GetMapping
    public List<RecoveryAssessment> getAllAssessments(
            Authentication authentication) {

        return service.getAccessibleAssessments(authentication);
    }

    @GetMapping("/{id}")
    public RecoveryAssessment getAssessment(
            @PathVariable Long id,
            Authentication authentication) {

        return service.getAssessment(id, authentication);
    }

    @GetMapping("/mother/{motherId}")
    public List<RecoveryAssessment> getMotherAssessments(
            @PathVariable Long motherId,
            Authentication authentication) {

        return service.getMotherAssessments(
                motherId, authentication
        );
    }

    @GetMapping("/my")
    public List<RecoveryAssessment> getLoggedInMotherAssessments(
            Authentication authentication) {

        return service.getLoggedInMotherAssessments(authentication);
    }

    @GetMapping("/doctor")
    public List<RecoveryAssessment> getLoggedInDoctorAssessments(
            Authentication authentication) {

        return service.getLoggedInDoctorAssessments(authentication);
    }

    @PutMapping("/{id}")
    public RecoveryAssessment updateAssessment(
            @PathVariable Long id,
            @RequestBody RecoveryAssessment assessment,
            Authentication authentication) {

        return service.updateAssessment(
                id, assessment, authentication
        );
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.METHOD_NOT_ALLOWED)
    public void deleteAssessment(@PathVariable Long id) {
        // Clinical records must not be permanently deleted.
    }
}
