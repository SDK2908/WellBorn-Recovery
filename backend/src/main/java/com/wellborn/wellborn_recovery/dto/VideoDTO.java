package com.wellborn.wellborn_recovery.dto;

public class VideoDTO {

    private String title;
    private String videoId;
    private String thumbnail;

    public VideoDTO() {
    }

    public VideoDTO(
            String title,
            String videoId,
            String thumbnail
    ) {
        this.title = title;
        this.videoId = videoId;
        this.thumbnail = thumbnail;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(
            String title
    ) {
        this.title = title;
    }

    public String getVideoId() {
        return videoId;
    }

    public void setVideoId(
            String videoId
    ) {
        this.videoId = videoId;
    }

    public String getThumbnail() {
        return thumbnail;
    }

    public void setThumbnail(
            String thumbnail
    ) {
        this.thumbnail = thumbnail;
    }
}