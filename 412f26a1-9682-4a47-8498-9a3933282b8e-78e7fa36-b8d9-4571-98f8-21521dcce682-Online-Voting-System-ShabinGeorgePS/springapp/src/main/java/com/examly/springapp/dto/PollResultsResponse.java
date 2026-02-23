package com.examly.springapp.dto;

import java.util.List;

public class PollResultsResponse {
    private Long pollId;
    private List<OptionResult> results;

    public static class OptionResult {
        private Long optionId;
        private String text;
        private int voteCount;

    }

}