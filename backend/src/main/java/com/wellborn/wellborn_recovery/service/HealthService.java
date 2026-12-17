
package com.wellborn.wellborn_recovery.service;

import com.wellborn.wellborn_recovery.dto.HealthArticle;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.UriComponentsBuilder;

import org.w3c.dom.*;

import javax.xml.XMLConstants;
import javax.xml.parsers.DocumentBuilderFactory;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.net.URI;
import java.util.ArrayList;
import java.util.List;

@Service
public class HealthService {

    @Value("${medline.api.url}")
    private String apiUrl;

    private final RestTemplate restTemplate;

    public HealthService() {

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(10000);

        restTemplate = new RestTemplate(factory);
    }

    public List<HealthArticle> searchArticles(String query) {

        if (query == null ||
                query.isBlank() ||
                query.length() > 120) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Enter a valid health topic"
            );
        }

        try {

            URI uri = UriComponentsBuilder
                    .fromUriString(apiUrl)
                    .queryParam("db", "healthTopics")
                    .queryParam("term", "{query}")
                    .queryParam("retmax", 10)
                    .encode()
                    .buildAndExpand(query.trim())
                    .toUri();

            String xml =
                    restTemplate.getForObject(
                            uri,
                            String.class
                    );

            if (xml == null) {
                throw new IllegalStateException();
            }

            DocumentBuilderFactory factory =
                    DocumentBuilderFactory.newInstance();

            factory.setFeature(
                    XMLConstants.FEATURE_SECURE_PROCESSING,
                    true
            );

            factory.setFeature(
                    "http://apache.org/xml/features/disallow-doctype-decl",
                    true
            );

            factory.setFeature(
                    "http://xml.org/sax/features/external-general-entities",
                    false
            );

            factory.setFeature(
                    "http://xml.org/sax/features/external-parameter-entities",
                    false
            );

            factory.setAttribute(
                    XMLConstants.ACCESS_EXTERNAL_DTD,
                    ""
            );

            factory.setAttribute(
                    XMLConstants.ACCESS_EXTERNAL_SCHEMA,
                    ""
            );

            factory.setXIncludeAware(false);
            factory.setExpandEntityReferences(false);

            Document document =
                    factory.newDocumentBuilder()
                            .parse(
                                    new ByteArrayInputStream(
                                            xml.getBytes(
                                                    StandardCharsets.UTF_8
                                            )
                                    )
                            );

            NodeList documents =
                    document.getElementsByTagName("document");

            List<HealthArticle> articles =
                    new ArrayList<>();

            for (int i = 0;
                 i < documents.getLength() &&
                         articles.size() < 10;
                 i++) {

                Element element =
                        (Element) documents.item(i);

                String link =
                        element.getAttribute("url");

                if (!isTrustedLink(link)) {
                    continue;
                }

                String title = "";
                String summary = "";

                NodeList contents =
                        element.getElementsByTagName("content");

                for (int j = 0;
                     j < contents.getLength();
                     j++) {

                    Element content =
                            (Element) contents.item(j);

                    String name =
                            content.getAttribute("name");

                    if ("title".equals(name)) {

                        title = cleanText(
                                content.getTextContent()
                        );
                    }

                    if ("FullSummary".equals(name)) {

                        summary = cleanText(
                                content.getTextContent()
                        );
                    }
                }

                if (title.isBlank()) {
                    continue;
                }

                if (summary.length() > 500) {

                    summary =
                            summary.substring(0, 500) + "...";
                }

                articles.add(
                        new HealthArticle(
                                title,
                                link,
                                summary
                        )
                );
            }

            return articles;

        } catch (Exception e) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Health article provider is currently unavailable"
            );
        }
    }

    private boolean isTrustedLink(String link) {

        try {

            URI uri = URI.create(link);

            return "https".equalsIgnoreCase(uri.getScheme())
                    && "medlineplus.gov"
                    .equalsIgnoreCase(uri.getHost())
                    && uri.getUserInfo() == null;

        } catch (Exception e) {

            return false;
        }
    }

    private String cleanText(String text) {

        if (text == null) {
            return "";
        }

        return text
                .replace("&lt;", "<")
                .replace("&gt;", ">")
                .replace("&amp;", "&")
                .replace("&nbsp;", " ")
                .replace("&quot;", "\"")
                .replace("&#39;", "'")
                .replaceAll("<[^>]+>", " ")
                .replaceAll("\\s+", " ")
                .trim();
    }
}
