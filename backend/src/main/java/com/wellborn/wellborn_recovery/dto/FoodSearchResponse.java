package com.wellborn.wellborn_recovery.dto;

public class FoodSearchResponse {

    private Long fdcId;
    private String foodName;

    public FoodSearchResponse() {
    }

    public FoodSearchResponse(Long fdcId, String foodName) {
        this.fdcId = fdcId;
        this.foodName = foodName;
    }

    public Long getFdcId() {
        return fdcId;
    }

    public void setFdcId(Long fdcId) {
        this.fdcId = fdcId;
    }

    public String getFoodName() {
        return foodName;
    }

    public void setFoodName(String foodName) {
        this.foodName = foodName;
    }
}