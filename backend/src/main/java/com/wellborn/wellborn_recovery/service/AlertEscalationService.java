
package com.wellborn.wellborn_recovery.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class AlertEscalationService {

    private final RedFlagAlertService alertService;

    public AlertEscalationService(
            RedFlagAlertService alertService) {

        this.alertService = alertService;
    }

    @Scheduled(
            fixedDelay = 60000,
            initialDelay = 10000
    )
    public void checkOverdueAlerts() {

        alertService.escalateOverdueAlerts();
    }
}
