package com.examly.springapp.controller;

import com.examly.springapp.dto.PollCreateRequest;
import com.examly.springapp.dto.PollVoteRequest;
import com.examly.springapp.model.Poll;
import com.examly.springapp.model.PollOption;
import com.examly.springapp.model.Vote;
import com.examly.springapp.repository.PollOptionRepository;
import com.examly.springapp.repository.PollRepository;
import com.examly.springapp.repository.VoteRepository;
import com.examly.springapp.service.PollService;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.exception.ValidationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/polls")
public class PollController {

        @Autowired
        private PollService pollService;

        @Autowired
        private PollRepository pollRepository;

        @Autowired
        private PollOptionRepository pollOptionRepository;

        @Autowired
        private VoteRepository voteRepository;

        @PostMapping
        public ResponseEntity<?> createPoll(@RequestBody PollCreateRequest request) {
                Poll poll = pollService.createPoll(request);
                Map<String, Object> resp = new HashMap<>();
                resp.put("id", poll.getId());
                resp.put("title", poll.getTitle());
                resp.put("description", poll.getDescription());
                resp.put("createdBy", poll.getCreatedBy());
                resp.put("createdAt", poll.getCreatedAt());
                resp.put("expiresAt", poll.getExpiresAt());
                resp.put("isPublic", poll.isPublic());
                resp.put("allowAnonymous", poll.isAllowAnonymous());
                List<Map<String, Object>> options = new ArrayList<>();
                for (PollOption option : poll.getOptions()) {
                        Map<String, Object> opt = new HashMap<>();
                        opt.put("id", option.getId());
                        opt.put("text", option.getText());
                        options.add(opt);
                }
                resp.put("options", options);
                return ResponseEntity.status(HttpStatus.CREATED).body(resp);
        }

        @GetMapping("/public")
        public ResponseEntity<?> getPublicPolls(@RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size) {
                Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
                Page<Poll> polls = pollRepository.findByIsPublicTrue(pageable);
                List<Map<String, Object>> content = new ArrayList<>();
                for (Poll poll : polls.getContent()) {
                        Map<String, Object> pollMap = new HashMap<>();
                        pollMap.put("id", poll.getId());
                        pollMap.put("title", poll.getTitle());
                        pollMap.put("description", poll.getDescription());
                        pollMap.put("createdBy", poll.getCreatedBy());
                        pollMap.put("createdAt", poll.getCreatedAt());
                        pollMap.put("expiresAt", poll.getExpiresAt());
                        pollMap.put("isPublic", poll.isPublic());
                        pollMap.put("allowAnonymous", poll.isAllowAnonymous());
                        List<Map<String, Object>> options = new ArrayList<>();
                        for (PollOption option : poll.getOptions()) {
                                Map<String, Object> opt = new HashMap<>();
                                opt.put("id", option.getId());
                                opt.put("text", option.getText());
                                options.add(opt);
                        }
                        pollMap.put("options", options);
                        content.add(pollMap);
                }
                Map<String, Object> resp = new HashMap<>();
                resp.put("content", content);
                resp.put("totalElements", polls.getTotalElements());
                resp.put("totalPages", polls.getTotalPages());
                resp.put("size", polls.getSize());
                resp.put("number", polls.getNumber());
                return ResponseEntity.ok(resp);
        }

        @GetMapping("/private")
        public ResponseEntity<?> getPrivatePolls(@RequestParam(defaultValue = "0") int page,
                        @RequestParam(defaultValue = "10") int size) {
                Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
                Page<Poll> polls = pollRepository.findByIsPublicFalse(pageable);
                List<Map<String, Object>> content = new ArrayList<>();
                for (Poll poll : polls.getContent()) {
                        Map<String, Object> pollMap = new HashMap<>();
                        pollMap.put("id", poll.getId());
                        pollMap.put("title", poll.getTitle());
                        pollMap.put("description", poll.getDescription());
                        pollMap.put("createdBy", poll.getCreatedBy());
                        pollMap.put("createdAt", poll.getCreatedAt());
                        pollMap.put("expiresAt", poll.getExpiresAt());
                        pollMap.put("isPublic", poll.isPublic());
                        pollMap.put("allowAnonymous", poll.isAllowAnonymous());
                        List<Map<String, Object>> options = new ArrayList<>();
                        for (PollOption option : poll.getOptions()) {
                                Map<String, Object> opt = new HashMap<>();
                                opt.put("id", option.getId());
                                opt.put("text", option.getText());
                                options.add(opt);
                        }
                        pollMap.put("options", options);
                        content.add(pollMap);
                }
                Map<String, Object> resp = new HashMap<>();
                resp.put("content", content);
                resp.put("totalElements", polls.getTotalElements());
                resp.put("totalPages", polls.getTotalPages());
                resp.put("size", polls.getSize());
                resp.put("number", polls.getNumber());
                return ResponseEntity.ok(resp);
        }

        @GetMapping("/{pollId}")
        public ResponseEntity<?> getPollDetails(@PathVariable Long pollId) {
                Poll poll = pollRepository.findById(pollId)
                                .orElseThrow(() -> new ResourceNotFoundException("Poll not found"));
                Map<String, Object> resp = new HashMap<>();
                resp.put("id", poll.getId());
                resp.put("title", poll.getTitle());
                resp.put("description", poll.getDescription());
                resp.put("createdBy", poll.getCreatedBy());
                resp.put("createdAt", poll.getCreatedAt());
                resp.put("expiresAt", poll.getExpiresAt());
                resp.put("isPublic", poll.isPublic());
                resp.put("allowAnonymous", poll.isAllowAnonymous());
                List<Map<String, Object>> options = new ArrayList<>();
                for (PollOption option : poll.getOptions()) {
                        Map<String, Object> opt = new HashMap<>();
                        opt.put("id", option.getId());
                        opt.put("text", option.getText());
                        options.add(opt);
                }
                resp.put("options", options);
                return ResponseEntity.ok(resp);
        }

        @PostMapping("/{pollId}/vote")
        public ResponseEntity<?> castVote(@PathVariable Long pollId, @RequestBody PollVoteRequest voteRequest) {
                pollService.castVote(pollId, voteRequest);
                Map<String, String> resp = new HashMap<>();
                resp.put("message", "Vote cast successfully");
                return ResponseEntity.ok(resp);
        }

        @GetMapping("/{pollId}/results")
        public ResponseEntity<?> getPollResults(@PathVariable Long pollId) {
                Poll poll = pollRepository.findById(pollId)
                                .orElseThrow(() -> new ResourceNotFoundException("Poll not found"));

                List<Vote> allVotes = voteRepository.findByOption_Poll_Id(pollId);

                List<PollOption> options = poll.getOptions();
                List<Map<String, Object>> optionResults = new ArrayList<>();
                int totalVotes = 0;

                for (PollOption option : options) {
                        long count = allVotes.stream()
                                        .filter(v -> v.getOption().getId().equals(option.getId()))
                                        .count();

                        Map<String, Object> opt = new HashMap<>();
                        opt.put("id", option.getId());
                        opt.put("text", option.getText());
                        opt.put("voteCount", (int) count);
                        optionResults.add(opt);
                        totalVotes += count;
                }

                Map<String, Object> resp = new HashMap<>();
                resp.put("id", poll.getId());
                resp.put("title", poll.getTitle());
                resp.put("description", poll.getDescription());
                resp.put("createdBy", poll.getCreatedBy());
                resp.put("createdAt", poll.getCreatedAt());
                resp.put("expiresAt", poll.getExpiresAt());
                resp.put("isPublic", poll.isPublic());
                resp.put("allowAnonymous", poll.isAllowAnonymous());
                resp.put("options", optionResults);
                resp.put("totalVotes", totalVotes);
                return ResponseEntity.ok(resp);
        }

        @DeleteMapping("/mine/{pollId}")
        public ResponseEntity<?> deleteMyPoll(@PathVariable Long pollId, @RequestHeader("Authorization") String token) {
                if (token == null || !token.startsWith("Bearer ")) {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                        .body("Authorization token is missing or invalid.");
                }

                String username = token.substring(7); // Extracts username from "Bearer <username>"

                try {
                        pollService.deletePollByUser(pollId, username);
                        return ResponseEntity.ok("Poll deleted successfully.");
                } catch (ResourceNotFoundException e) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
                } catch (ValidationException e) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
                }
        }

        @PutMapping("/mine/{pollId}")
        public ResponseEntity<?> updateMyPoll(@PathVariable Long pollId,
                        @RequestHeader("Authorization") String token,
                        @RequestBody com.examly.springapp.dto.PollUpdateRequest request) {
                if (token == null || !token.startsWith("Bearer ")) {
                        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                                        .body("Authorization token is missing or invalid.");
                }

                String username = token.substring(7);

                try {
                        Poll updated = pollService.updatePollByUser(pollId, username, request);
                        Map<String, Object> resp = new HashMap<>();
                        resp.put("id", updated.getId());
                        resp.put("title", updated.getTitle());
                        resp.put("description", updated.getDescription());
                        resp.put("createdBy", updated.getCreatedBy());
                        resp.put("createdAt", updated.getCreatedAt());
                        resp.put("expiresAt", updated.getExpiresAt());
                        resp.put("isPublic", updated.isPublic());
                        resp.put("allowAnonymous", updated.isAllowAnonymous());
                        return ResponseEntity.ok(resp);
                } catch (ResourceNotFoundException e) {
                        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
                } catch (ValidationException e) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(e.getMessage());
                }
        }
}