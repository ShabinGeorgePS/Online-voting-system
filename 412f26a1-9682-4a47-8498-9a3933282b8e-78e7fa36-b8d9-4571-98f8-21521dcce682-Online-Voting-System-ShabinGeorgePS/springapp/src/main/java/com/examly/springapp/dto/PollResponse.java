package com.examly.springapp.dto;

import java.time.LocalDateTime;
import java.util.List;

public class PollResponse {
    private Long id;
    private String title;
    private String description;
    private String createdBy;
    private LocalDateTime createdAt;
    private LocalDateTime expiresAt;
    private boolean isPublic;
    private boolean allowAnonymous;
    private List<OptionResponse> options;

    

    public static class OptionResponse {
        private Long id;
        private String text;
        private int voteCount;

    }
}