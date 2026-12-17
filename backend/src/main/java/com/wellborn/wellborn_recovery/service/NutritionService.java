
package com.wellborn.wellborn_recovery.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.wellborn.wellborn_recovery.dto.FoodSearchResponse;
import com.wellborn.wellborn_recovery.dto.NutritionRequest;
import com.wellborn.wellborn_recovery.dto.NutritionResponse;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class NutritionService {

    @Value("${usda.api.key:}")
    private String apiKey;

    @Value("${usda.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper mapper = new ObjectMapper();

    public NutritionService() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);

        restTemplate = new RestTemplate(factory);
    }

    private void requireApiKey() {

        if (apiKey == null || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Nutrition service is not configured"
            );
        }
    }

    private JsonNode fetch(URI uri) {

        try {

            String response =
                    restTemplate.getForObject(
                            uri,
                            String.class
                    );

            return mapper.readTree(response);

        } catch (HttpClientErrorException.NotFound e) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Food record not found"
            );

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Nutrition provider is currently unavailable"
            );
        }
    }

    public List<FoodSearchResponse> searchFoods(
            NutritionRequest request) {

        if (request == null ||
                request.getQuery() == null ||
                request.getQuery().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a food name"
            );
        }

        String query = request.getQuery().trim();

        if (query.length() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query is too long"
            );
        }

        requireApiKey();

        URI uri = UriComponentsBuilder
                .fromUriString(apiUrl)
                .path("/foods/search")
                .queryParam("query", "{query}")
                .queryParam("dataType", "Foundation", "SR Legacy")
                .queryParam("pageSize", 20)
                .queryParam("api_key", "{key}")
                .encode()
                .buildAndExpand(Map.of(
                        "query", query,
                        "key", apiKey
                ))
                .toUri();

        JsonNode root = fetch(uri);

        List<FoodSearchResponse> results =
                new ArrayList<>();

        for (JsonNode food : root.path("foods")) {

            long id = food.path("fdcId").asLong();

            String name =
                    food.path("description").asText("");

            String type =
                    food.path("dataType").asText("");

            if (id > 0 && !name.isBlank() &&
                    ("Foundation".equals(type) ||
                            "SR Legacy".equals(type))) {

                results.add(
                        new FoodSearchResponse(id, name)
                );
            }
        }

        return results;
    }

    public NutritionResponse getNutrition(Long fdcId) {

        if (fdcId == null || fdcId <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid food identifier"
            );
        }

        requireApiKey();

        URI uri = UriComponentsBuilder
                .fromUriString(apiUrl)
                .path("/food/{id}")
                .queryParam("api_key", "{key}")
                .encode()
                .buildAndExpand(Map.of(
                        "id", fdcId,
                        "key", apiKey
                ))
                .toUri();

        JsonNode root = fetch(uri);

        String dataType =
                root.path("dataType").asText("");

        if (!"Foundation".equals(dataType) &&
                !"SR Legacy".equals(dataType)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported food data type"
            );
        }

        Double calories = null;
        Double protein = null;
        Double carbohydrates = null;
        Double fat = null;
        Double fiber = null;
        Double potassium = null;

        Double alternateEnergy = null;

        for (JsonNode item : root.path("foodNutrients")) {

            JsonNode nutrient = item.path("nutrient");

            int nutrientId =
                    nutrient.path("id").asInt();

            String unit =
                    nutrient.path("unitName").asText("");

            JsonNode amount = item.path("amount");

            if (!amount.isNumber()) {
                continue;
            }

            double value = amount.asDouble();

            if (!Double.isFinite(value) || value < 0) {
                continue;
            }

            switch (nutrientId) {

                case 1008:
                    if ("kcal".equalsIgnoreCase(unit)) {
                        calories = value;
                    }
                    break;

                case 2047:
                case 2048:
                    if ("kcal".equalsIgnoreCase(unit)
                            && alternateEnergy == null) {
                        alternateEnergy = value;
                    }
                    break;

                case 1003:
                    if ("g".equalsIgnoreCase(unit)) {
                        protein = value;
                    }
                    break;

                case 1005:
                    if ("g".equalsIgnoreCase(unit)) {
                        carbohydrates = value;
                    }
                    break;

                case 1004:
                    if ("g".equalsIgnoreCase(unit)) {
                        fat = value;
                    }
                    break;

                case 1079:
                    if ("g".equalsIgnoreCase(unit)) {
                        fiber = value;
                    }
                    break;

                case 1092:
                    if ("mg".equalsIgnoreCase(unit)) {
                        potassium = value;
                    }
                    break;

                default:
                    break;
            }
        }

        if (calories == null) {
            calories = alternateEnergy;
        }

        return new NutritionResponse(
                root.path("description").asText("Unknown food"),
                calories,
                protein,
                carbohydrates,
                fat,
                fiber,
                potassium,
                "General food composition information per 100 g. "
                        + "Individual postpartum nutritional needs vary. "
                        + "Follow your healthcare provider's dietary guidance."
        );
    }
}
