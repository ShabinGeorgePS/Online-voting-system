package com.examly.springapp.model;

import jakarta.persistence.*;

@Entity
public class Vote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String votedBy;

    @ManyToOne
    @JoinColumn(name = "option_id")
    private PollOption option;

    // Getters and setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getVotedBy() {
        return votedBy;
    }

    public void setVotedBy(String votedBy) {
        this.votedBy = votedBy;
    }

    public PollOption getOption() {
        return option;
    }

    public void setOption(PollOption option) {
        this.option = option;
    }
}