package com.magazine.controller;

import com.magazine.dto.ArticleRequest;
import com.magazine.dto.MessageResponse;
import com.magazine.model.Article;
import com.magazine.model.Category;
import com.magazine.model.User;
import com.magazine.repository.ArticleRepository;
import com.magazine.repository.CategoryRepository;
import com.magazine.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    @Autowired
    private ArticleRepository articleRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping
    public List<Article> getAllArticles() {
        return articleRepository.findAllByOrderByCreatedAtDesc();
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('AUTHOR') or hasRole('ADMIN')")
    public List<Article> getMyArticles() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        
        boolean isAdmin = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (isAdmin) {
            return articleRepository.findAllByOrderByCreatedAtDesc();
        } else {
            Optional<User> userOpt = userRepository.findByUsername(username);
            return userOpt.map(user -> articleRepository.findByAuthorIdOrderByCreatedAtDesc(user.getId()))
                    .orElse(java.util.Collections.emptyList());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Article> getArticleById(@PathVariable Long id) {
        Optional<Article> article = articleRepository.findById(id);
        return article.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('AUTHOR') or hasRole('ADMIN')")
    public ResponseEntity<?> createArticle(@RequestBody ArticleRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        
        Optional<User> userOpt = userRepository.findByUsername(username);
        Optional<Category> catOpt = categoryRepository.findById(request.getCategoryId());

        if (userOpt.isPresent() && catOpt.isPresent()) {
            Article article = new Article();
            article.setTitle(request.getTitle());
            article.setContent(request.getContent());
            article.setCoverImageUrl(request.getCoverImageUrl());
            article.setAuthor(userOpt.get());
            article.setCategory(catOpt.get());

            articleRepository.save(article);
            return ResponseEntity.ok(article);
        }
        return ResponseEntity.badRequest().body(new MessageResponse("User or Category not found"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('AUTHOR') or hasRole('ADMIN')")
    public ResponseEntity<?> updateArticle(@PathVariable Long id, @RequestBody ArticleRequest request) {
        Optional<Article> articleOpt = articleRepository.findById(id);
        if (articleOpt.isPresent()) {
            Article article = articleOpt.get();
            
            // Check ownership
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            
            if (!article.getAuthor().getUsername().equals(auth.getName()) && !isAdmin) {
                return ResponseEntity.status(403).body(new MessageResponse("You don't have permission to edit this article"));
            }

            Optional<Category> catOpt = categoryRepository.findById(request.getCategoryId());
            if (catOpt.isPresent()) {
                article.setTitle(request.getTitle());
                article.setContent(request.getContent());
                article.setCoverImageUrl(request.getCoverImageUrl());
                article.setCategory(catOpt.get());
                articleRepository.save(article);
                return ResponseEntity.ok(article);
            }
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('AUTHOR') or hasRole('ADMIN')")
    public ResponseEntity<?> deleteArticle(@PathVariable Long id) {
        Optional<Article> articleOpt = articleRepository.findById(id);
        if (articleOpt.isPresent()) {
            Article article = articleOpt.get();
            
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
            
            if (!article.getAuthor().getUsername().equals(auth.getName()) && !isAdmin) {
                return ResponseEntity.status(403).body(new MessageResponse("You don't have permission to delete this article"));
            }

            articleRepository.delete(article);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
