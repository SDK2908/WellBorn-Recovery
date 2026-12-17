
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.entity.CarePlan;
import com.wellborn.wellborn_recovery.service.CarePlanService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/careplan")
public class CarePlanController {

    private final CarePlanService carePlanService;

    public CarePlanController(
            CarePlanService carePlanService) {

        this.carePlanService = carePlanService;
    }

    public record StatusRequest(String status) {}

    @PostMapping("/{motherId}")
    @ResponseStatus(HttpStatus.CREATED)
    public CarePlan saveCarePlan(
            @PathVariable Long motherId,
            @RequestBody CarePlan carePlan,
            Authentication authentication) {

        return carePlanService.saveCarePlan(
                motherId,
                carePlan,
                authentication
        );
    }

    @GetMapping
    public List<CarePlan> getAllCarePlans(
            Authentication authentication) {

        return carePlanService.getAccessibleCarePlans(
                authentication
        );
    }

    @GetMapping("/{id}")
    public CarePlan getCarePlan(
            @PathVariable Long id,
            Authentication authentication) {

        return carePlanService.getCarePlan(
                id,
                authentication
        );
    }

    @GetMapping("/mother/{motherId}")
    public List<CarePlan> getMotherCarePlans(
            @PathVariable Long motherId,
            Authentication authentication) {

        return carePlanService.getMotherCarePlans(
                motherId,
                authentication
        );
    }

    @GetMapping("/my")
    public List<CarePlan> getLoggedInMotherCarePlans(
            Authentication authentication) {

        return carePlanService.getLoggedInMotherCarePlans(
                authentication
        );
    }

    @GetMapping("/doctor")
    public List<CarePlan> getLoggedInDoctorCarePlans(
            Authentication authentication) {

        return carePlanService.getLoggedInDoctorCarePlans(
                authentication
        );
    }

    @PutMapping("/{id}")
    public CarePlan updateCarePlan(
            @PathVariable Long id,
            @RequestBody CarePlan carePlan,
            Authentication authentication) {

        return carePlanService.updateCarePlan(
                id,
                carePlan,
                authentication
        );
    }

    @PatchMapping("/{id}/status")
    public CarePlan updateStatus(
            @PathVariable Long id,
            @RequestBody StatusRequest request,
            Authentication authentication) {

        return carePlanService.updateStatus(
                id,
                request.status(),
                authentication
        );
    }

    @DeleteMapping("/{id}")
    public void deleteCarePlan(@PathVariable Long id) {

        throw new ResponseStatusException(
                HttpStatus.METHOD_NOT_ALLOWED,
                "Care plans cannot be permanently deleted"
        );
    }
}
