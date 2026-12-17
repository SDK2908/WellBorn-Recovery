
package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.service.RedFlagAlertService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notification")
public class NotificationController {

    private final RedFlagAlertService alertService;

    public NotificationController(
            RedFlagAlertService alertService) {

        this.alertService = alertService;
    }

    public record NotificationResponse(
            Long id,
            String title,
            String message,
            String notificationDate,
            String status,
            String severity
    ) {}

    @GetMapping
    public List<NotificationResponse> getNotifications(
            Authentication authentication) {

        return alertService.getMyAlerts(authentication)
                .stream()
                .map(alert -> new NotificationResponse(
                        alert.id(),
                        "Recovery Alert",
                        alert.symptoms(),
                        alert.createdAt().toString(),
                        alert.status(),
                        alert.severity()
                ))
                .toList();
    }
}
