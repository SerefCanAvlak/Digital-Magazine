package com.magazine.repository;

import com.magazine.model.Article;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ArticleRepository extends JpaRepository<Article, Long> {
    List<Article> findAllByOrderByCreatedAtDesc();
    List<Article> findByAuthorId(Long authorId);
    List<Article> findByAuthorIdOrderByCreatedAtDesc(Long authorId);
    List<Article> findByCategoryId(Long categoryId);
}
