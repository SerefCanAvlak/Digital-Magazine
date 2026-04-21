package com.magazine.controller;

import com.magazine.dto.MessageResponse;
import com.magazine.dto.UserUpdateRequest;
import com.magazine.model.Article;
import com.magazine.model.User;
import com.magazine.repository.ArticleRepository;
import com.magazine.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArticleRepository articleRepository;

    @GetMapping
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserUpdateRequest request) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            
            // Basic validation
            if (userRepository.existsByUsername(request.getUsername()) && !user.getUsername().equals(request.getUsername())) {
                return ResponseEntity.badRequest().body(new MessageResponse("Error: Username is already taken!"));
            }
            if (userRepository.existsByEmail(request.getEmail()) && !user.getEmail().equals(request.getEmail())) {
                return ResponseEntity.badRequest().body(new MessageResponse("Error: Email is already in use!"));
            }

            user.setUsername(request.getUsername());
            user.setEmail(request.getEmail());
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();

            // Prevent admin from deleting themselves
            if (user.getUsername().equals("admin")) {
                 return ResponseEntity.badRequest().body(new MessageResponse("Error: Cannot delete the super admin."));
            }

            // First delete all articles by this user
            List<Article> userArticles = articleRepository.findByAuthorId(id);
            articleRepository.deleteAll(userArticles);

            // Now delete the user
            userRepository.delete(user);
            return ResponseEntity.ok(new MessageResponse("User and their articles deleted successfully."));
        }
        return ResponseEntity.notFound().build();
    }
}
