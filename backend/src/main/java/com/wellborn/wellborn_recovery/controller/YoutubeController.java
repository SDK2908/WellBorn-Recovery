package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.dto.VideoDTO;
import com.wellborn.wellborn_recovery.service.YoutubeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/youtube")
@CrossOrigin(
        origins = "http://localhost:3000"
)
public class YoutubeController {

    @Autowired
    private YoutubeService youtubeService;

    @GetMapping("/postpartum")
    public List<VideoDTO>
    getVideos() {

        return youtubeService
                .getPostpartumVideos();
    }
}