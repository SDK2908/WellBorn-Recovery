
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.FamilyService;
import com.wellborn.wellborn_recovery.service.FamilyService.FamilyRequest;
import com.wellborn.wellborn_recovery.service.FamilyService.FamilyResponse;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/family")
@CrossOrigin(origins = "http://localhost:3000")
public class FamilyController {

    private final FamilyService familyService;

    public FamilyController(
            FamilyService familyService) {

        this.familyService = familyService;
    }

    // Mother registers a family member

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public FamilyResponse registerFamily(
            @RequestBody FamilyRequest request,
            Authentication authentication) {

        return familyService.registerFamily(
                request,
                authentication
        );
    }

    // Mother views her own family members

    @GetMapping("/my-members")
    public List<FamilyResponse> getMyFamilyMembers(
            Authentication authentication) {

        return familyService.getMyFamilyMembers(
                authentication
        );
    }

    // Family member views own profile

    @GetMapping("/me")
    public FamilyResponse getMyProfile(
            Authentication authentication) {

        return familyService.getMyProfile(
                authentication
        );
    }
}
