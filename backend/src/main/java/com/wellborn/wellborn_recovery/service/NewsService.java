
package com.wellborn.wellborn_recovery.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wellborn.wellborn_recovery.dto.ArticleDTO;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;

@Service
public class NewsService {

    @Value("${news.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate;
    private final ObjectMapper mapper = new ObjectMapper();

    public NewsService() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);

        restTemplate = new RestTemplate(factory);
    }

    public List<ArticleDTO> getPostpartumArticles() {

        if (apiKey == null || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "News service is not configured"
            );
        }

        try {

            URI uri = UriComponentsBuilder
                    .fromUriString(
                            "https://newsapi.org/v2/everything"
                    )
                    .queryParam("q", "{query}")
                    .queryParam(
                            "domains",
                            "who.int,cdc.gov,mayoclinic.org,nih.gov"
                    )
                    .queryParam("sortBy", "relevancy")
                    .queryParam("language", "en")
                    .queryParam("pageSize", 6)
                    .encode()
                    .buildAndExpand(
                            "postpartum OR maternal health OR breastfeeding"
                    )
                    .toUri();

            HttpHeaders headers = new HttpHeaders();

            headers.set("X-Api-Key", apiKey);

            String response = restTemplate.exchange(
                    uri,
                    HttpMethod.GET,
                    new HttpEntity<Void>(headers),
                    String.class
            ).getBody();

            JsonNode root = mapper.readTree(response);

            if (!"ok".equals(root.path("status").asText())) {
                throw new IllegalStateException();
            }

            List<ArticleDTO> articles =
                    new ArrayList<>();

            for (JsonNode item : root.path("articles")) {

                String title =
                        item.path("title").asText("");

                String url =
                        item.path("url").asText("");

                if (title.isBlank() ||
                        !url.startsWith("https://")) {
                    continue;
                }

                articles.add(
                        new ArticleDTO(
                                title,
                                item.path("description").asText(""),
                                url,
                                item.path("urlToImage").asText(""),
                                item.path("source")
                                        .path("name")
                                        .asText("")
                        )
                );
            }

            return articles;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "News provider is currently unavailable"
            );
        }
    }
}
