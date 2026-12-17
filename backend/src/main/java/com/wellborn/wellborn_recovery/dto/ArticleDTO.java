package com.wellborn.wellborn_recovery.dto;

public class ArticleDTO {

    private String title;
    private String description;
    private String url;
    private String imageUrl;
    private String source;

    public ArticleDTO() {
    }

    public ArticleDTO(
            String title,
            String description,
            String url,
            String imageUrl,
            String source
    ) {
        this.title = title;
        this.description = description;
        this.url = url;
        this.imageUrl = imageUrl;
        this.source = source;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(
            String description
    ) {
        this.description = description;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(
            String url
    ) {
        this.url = url;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(
            String imageUrl
    ) {
        this.imageUrl = imageUrl;
    }

    public String getSource() {
        return source;
    }

    public void setSource(
            String source
    ) {
        this.source = source;
    }
}