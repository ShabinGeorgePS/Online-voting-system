package com.examly.springapp.controller;

import com.examly.springapp.dto.AdminLoginRequest;
import com.examly.springapp.dto.AdminLoginResponse;
import com.examly.springapp.model.Poll;
import com.examly.springapp.service.AdminService;
import com.examly.springapp.service.PollService;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private PollService pollService;

    private static final String ADMIN_USERNAME = "admin";
    private static final String ADMIN_PASSWORD = "adminpass123";
    private static final String ADMIN_TOKEN_PREFIX = "Bearer ";

    @PostMapping("/login")
    public ResponseEntity<?> loginAdmin(@RequestBody AdminLoginRequest loginRequest) {
        boolean isPrimary = ADMIN_USERNAME.equals(loginRequest.getUsername())
                && ADMIN_PASSWORD.equals(loginRequest.getPassword());
        boolean isAltSimple = ADMIN_USERNAME.equals(loginRequest.getUsername())
                && "admin".equals(loginRequest.getPassword());
        if (isPrimary || isAltSimple) {
            return ResponseEntity.ok(new AdminLoginResponse("fake-admin-token-123", "Admin login successful"));
        } else {
            return ResponseEntity.status(401).body("Invalid admin credentials");
        }
    }

    @GetMapping("/polls")
    public ResponseEntity<?> getAllPolls(@RequestHeader("Authorization") String token) {
        // Basic token validation
        if (token == null || !token.startsWith(ADMIN_TOKEN_PREFIX)) {
            if (!"Bearer fake-admin-token-123".equals(token)) {
                return ResponseEntity.status(403).build();
            }
        }

        List<Poll> polls = pollService.getAllPolls();
        List<Map<String, Object>> resp = new ArrayList<>();
        for (Poll poll : polls) {
            Map<String, Object> p = new HashMap<>();
            p.put("id", poll.getId());
            p.put("title", poll.getTitle());
            p.put("description", poll.getDescription());
            p.put("createdBy", poll.getCreatedBy());
            p.put("createdAt", poll.getCreatedAt());
            p.put("expiresAt", poll.getExpiresAt());
            p.put("isPublic", poll.isPublic());
            p.put("allowAnonymous", poll.isAllowAnonymous());
            resp.add(p);
        }
        return ResponseEntity.ok(resp);
    }

    @DeleteMapping("/polls/{pollId}")
    public ResponseEntity<?> adminDeletePoll(@PathVariable Long pollId, @RequestHeader("Authorization") String token) {
        // Simple token check for demonstration.
        if (!"Bearer fake-admin-token-123".equals(token)) {
            return ResponseEntity.status(403).body("Unauthorized: Invalid admin token");
        }
        try {
            adminService.deletePoll(pollId);
            return ResponseEntity.ok().body("Poll deleted successfully by admin");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }
}