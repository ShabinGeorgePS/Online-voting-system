package com.examly.springapp.service;

import com.examly.springapp.dto.PollCreateRequest;
import com.examly.springapp.dto.PollVoteRequest;
import com.examly.springapp.dto.PollUpdateRequest;
import com.examly.springapp.exception.DuplicateVoteException;
import com.examly.springapp.exception.ResourceNotFoundException;
import com.examly.springapp.exception.ValidationException;
import com.examly.springapp.model.Poll;
import com.examly.springapp.model.PollOption;
import com.examly.springapp.model.Vote;
import com.examly.springapp.repository.PollRepository;
import com.examly.springapp.repository.VoteRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class PollService {

    @Autowired
    private PollRepository pollRepository;

    @Autowired
    private VoteRepository voteRepository;

    @Autowired
    private Validator validator;

    @Transactional
    public Poll createPoll(PollCreateRequest request) {
        // Validate title
        if (request.getTitle() == null || request.getTitle().trim().length() < 5) {
            throw new ValidationException("Title must be at least 5 characters");
        }

        // Validate options
        if (request.getOptions() == null || request.getOptions().size() < 2) {
            throw new ValidationException("At least 2 options are required");
        }

        // Validate option texts
        for (PollCreateRequest.PollOptionRequest opt : request.getOptions()) {
            if (opt.getText() == null || opt.getText().trim().isEmpty()) {
                throw new ValidationException("Option text cannot be empty");
            }
        }

        // Validate expires at
        if (request.getExpiresAt() == null || !request.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new ValidationException("expiresAt must be a future date");
        }

        // Validate created by
        if (request.getCreatedBy() == null || request.getCreatedBy().trim().isEmpty()) {
            throw new ValidationException("createdBy is required");
        }

        // Create poll
        Poll poll = new Poll();
        poll.setTitle(request.getTitle().trim());
        poll.setDescription(request.getDescription());
        poll.setCreatedBy(request.getCreatedBy().trim());
        poll.setCreatedAt(LocalDateTime.now());
        poll.setExpiresAt(request.getExpiresAt());
        poll.setPublic(request.isPublic());
        poll.setAllowAnonymous(request.isAllowAnonymous());

        // Create options
        List<PollOption> options = new ArrayList<>();
        for (PollCreateRequest.PollOptionRequest optReq : request.getOptions()) {
            PollOption option = new PollOption();
            option.setText(optReq.getText().trim());
            option.setPoll(poll);
            options.add(option);
        }
        poll.setOptions(options);

        // Additional validation using Bean Validation
        Set<ConstraintViolation<Poll>> violations = validator.validate(poll);
        if (!violations.isEmpty()) {
            StringBuilder sb = new StringBuilder();
            for (ConstraintViolation<Poll> v : violations) {
                sb.append(v.getPropertyPath()).append(": ").append(v.getMessage()).append("; ");
            }
            throw new ValidationException(sb.toString());
        }

        return pollRepository.save(poll);
    }

    @Transactional
    public void castVote(Long pollId, PollVoteRequest voteRequest) {
        String votedBy = voteRequest.getUsername() != null ? voteRequest.getUsername() : voteRequest.getVotedBy();
        if (votedBy == null || votedBy.trim().isEmpty()) {
            throw new ValidationException("Username is required to vote");
        }

        // Check for duplicate vote
        if (voteRepository.existsByOption_Poll_IdAndVotedBy(pollId, votedBy)) {
            throw new DuplicateVoteException("Already voted");
        }

        // Find poll
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResourceNotFoundException("Poll not found"));

        // Find option
        Optional<PollOption> optionOpt = poll.getOptions().stream()
                .filter(opt -> opt.getId().equals(voteRequest.getOptionId()))
                .findFirst();

        if (optionOpt.isEmpty()) {
            throw new ResourceNotFoundException("Option not found");
        }

        // Create and save vote
        Vote vote = new Vote();
        vote.setOption(optionOpt.get());
        vote.setVotedBy(votedBy);
        voteRepository.save(vote);
    }

    public void deletePollByUser(Long pollId, String username) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResourceNotFoundException("Poll not found with id: " + pollId));

        if (!poll.getCreatedBy().equals(username)) {
            throw new ValidationException("You are not authorized to delete this poll.");
        }

        pollRepository.delete(poll);
    }

    public Poll updatePollByUser(Long pollId, String username, PollUpdateRequest request) {
        Poll poll = pollRepository.findById(pollId)
                .orElseThrow(() -> new ResourceNotFoundException("Poll not found with id: " + pollId));

        if (!poll.getCreatedBy().equals(username)) {
            throw new ValidationException("You are not authorized to edit this poll.");
        }

        // Basic validations consistent with create rules
        if (request.getTitle() == null || request.getTitle().trim().length() < 5) {
            throw new ValidationException("Title must be at least 5 characters");
        }
        if (request.getDescription() == null || request.getDescription().trim().isEmpty()) {
            throw new ValidationException("Description cannot be empty");
        }

        poll.setTitle(request.getTitle().trim());
        poll.setDescription(request.getDescription().trim());

        return pollRepository.save(poll);
    }

    public List<Poll> getAllPolls() {
        return pollRepository.findAll();
    }
}