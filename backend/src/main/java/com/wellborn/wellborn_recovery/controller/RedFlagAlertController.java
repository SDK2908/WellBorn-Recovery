
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.RedFlagAlertService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/alerts")
public class RedFlagAlertController {

    private final RedFlagAlertService alertService;

    public RedFlagAlertController(
            RedFlagAlertService alertService) {

        this.alertService = alertService;
    }

    public record ResolveRequest(String notes) {}

    @GetMapping("/my")
    public List<RedFlagAlertService.AlertResponse> getAlerts(
            Authentication authentication) {

        return alertService.getMyAlerts(authentication);
    }

    @GetMapping("/summary")
    public RedFlagAlertService.AlertSummary getSummary(
            Authentication authentication) {

        return alertService.getSummary(authentication);
    }

    @PatchMapping("/{id}/acknowledge")
    public RedFlagAlertService.AlertResponse acknowledge(
            @PathVariable Long id,
            Authentication authentication) {

        return alertService.acknowledge(
                id,
                authentication
        );
    }

    @PatchMapping("/{id}/resolve")
    public RedFlagAlertService.AlertResponse resolve(
            @PathVariable Long id,
            @RequestBody ResolveRequest request,
            Authentication authentication) {

        return alertService.resolve(
                id,
                request.notes(),
                authentication
        );
    }

    @GetMapping("/{id}/history")
    public List<RedFlagAlertService.ActivityResponse> getHistory(
            @PathVariable Long id,
            Authentication authentication) {

        return alertService.getHistory(
                id,
                authentication
        );
    }
}
