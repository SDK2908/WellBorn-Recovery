
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.FamilyConsentService;

import com.wellborn.wellborn_recovery.service.FamilyConsentService.ConsentRequest;
import com.wellborn.wellborn_recovery.service.FamilyConsentService.ConsentResponse;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/family/consent")
@CrossOrigin(origins = "http://localhost:3000")
public class FamilyConsentController {

    private final FamilyConsentService consentService;

    public FamilyConsentController(
            FamilyConsentService consentService) {

        this.consentService = consentService;
    }

    // View all family consent records

    @GetMapping("/my")
    public List<ConsentResponse> getMyConsents(
            Authentication authentication) {

        return consentService.getMyConsents(
                authentication
        );
    }

    // View individual family consent

    @GetMapping("/{familyId}")
    public ConsentResponse getConsent(
            @PathVariable Long familyId,
            Authentication authentication) {

        return consentService.getConsent(
                familyId,
                authentication
        );
    }

    // Grant or update permissions

    @PutMapping("/{familyId}")
    public ConsentResponse updateConsent(
            @PathVariable Long familyId,
            @RequestBody ConsentRequest request,
            Authentication authentication) {

        return consentService.updateConsent(
                familyId,
                request,
                authentication
        );
    }

    // Revoke all permissions

    @PatchMapping("/{familyId}/revoke")
    public ConsentResponse revokeConsent(
            @PathVariable Long familyId,
            Authentication authentication) {

        return consentService.revokeConsent(
                familyId,
                authentication
        );
    }
}
