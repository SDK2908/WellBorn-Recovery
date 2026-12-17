package com.wellborn.wellborn_recovery.controller;

import com.wellborn.wellborn_recovery.dto.ArticleDTO;
import com.wellborn.wellborn_recovery.service.NewsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/news")
@CrossOrigin(
        origins = "http://localhost:3000"
)
public class NewsController {

    @Autowired
    private NewsService newsService;

    @GetMapping("/postpartum")
    public List<ArticleDTO>
    getArticles() {

        return newsService
                .getPostpartumArticles();
    }
}