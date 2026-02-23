package com.examly.springapp.dto;

public class PollVoteRequest {
    private Long optionId;
    private String username;
    private String votedBy;

    public Long getOptionId() { return optionId; }
    public void setOptionId(Long optionId) { this.optionId = optionId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getVotedBy() { return votedBy; }
    public void setVotedBy(String votedBy) { this.votedBy = votedBy; }
}