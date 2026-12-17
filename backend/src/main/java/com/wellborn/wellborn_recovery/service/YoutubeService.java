
package com.wellborn.wellborn_recovery.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.wellborn.wellborn_recovery.dto.VideoDTO;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;

@Service
public class YoutubeService {

    @Value("${youtube.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate;
    private final ObjectMapper mapper = new ObjectMapper();

    public YoutubeService() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);

        restTemplate = new RestTemplate(factory);
    }

    public List<VideoDTO> getPostpartumVideos() {

        if (apiKey == null || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Video service is not configured"
            );
        }

        try {

            URI uri = UriComponentsBuilder
                    .fromUriString(
                            "https://www.googleapis.com/youtube/v3/search"
                    )
                    .queryParam("part", "snippet")
                    .queryParam("q", "{query}")
                    .queryParam("type", "video")
                    .queryParam("safeSearch", "strict")
                    .queryParam("maxResults", 6)
                    .queryParam("relevanceLanguage", "en")
                    .queryParam("key", "{key}")
                    .encode()
                    .buildAndExpand(
                            "postpartum recovery maternal health",
                            apiKey
                    )
                    .toUri();

            String response =
                    restTemplate.getForObject(
                            uri,
                            String.class
                    );

            JsonNode root = mapper.readTree(response);

            List<VideoDTO> videos =
                    new ArrayList<>();

            for (JsonNode item : root.path("items")) {

                JsonNode snippet = item.path("snippet");

                String title =
                        snippet.path("title").asText("");

                String videoId =
                        item.path("id")
                                .path("videoId")
                                .asText("");

                String thumbnail =
                        snippet.path("thumbnails")
                                .path("high")
                                .path("url")
                                .asText("");

                if (videoId.matches("[A-Za-z0-9_-]{11}")
                        && !title.isBlank()) {

                    videos.add(
                            new VideoDTO(
                                    title,
                                    videoId,
                                    thumbnail
                            )
                    );
                }
            }

            return videos;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Video provider is currently unavailable"
            );
        }
    }
}
