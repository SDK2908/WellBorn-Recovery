package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.dto.FoodSearchResponse;
import com.wellborn.wellborn_recovery.dto.NutritionRequest;
import com.wellborn.wellborn_recovery.service.NutritionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.wellborn.wellborn_recovery.dto.NutritionResponse;

import java.util.List;

@RestController
@RequestMapping("/nutrition")
@CrossOrigin(origins = "http://localhost:3000")
public class NutritionController {

    @Autowired
    private NutritionService nutritionService;

    @PostMapping("/search")
    public List<FoodSearchResponse> searchFoods(
            @RequestBody NutritionRequest request) {

        return nutritionService.searchFoods(request);

    }

    @GetMapping("/{fdcId}")
    public NutritionResponse getNutrition(
            @PathVariable Long fdcId) {

        return nutritionService.getNutrition(fdcId);

    }

}