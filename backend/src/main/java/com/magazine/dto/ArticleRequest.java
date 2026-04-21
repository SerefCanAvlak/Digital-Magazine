package com.magazine.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ArticleRequest {
    private String title;
    private String content;
    private String coverImageUrl;
    private Long categoryId;
}
