package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.dto.HealthArticle;
import com.wellborn.wellborn_recovery.service.HealthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/health")
@CrossOrigin(origins = "http://localhost:3000")
public class HealthController {

    @Autowired
    private HealthService healthService;

    @GetMapping("/search")
    public List<HealthArticle> searchArticles(
            @RequestParam String query) {

        return healthService.searchArticles(query);
    }
}