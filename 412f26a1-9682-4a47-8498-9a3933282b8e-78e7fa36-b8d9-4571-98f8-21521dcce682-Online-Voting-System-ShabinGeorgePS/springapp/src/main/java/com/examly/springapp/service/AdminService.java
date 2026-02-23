package com.examly.springapp.service;

import com.examly.springapp.repository.PollRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AdminService {

    @Autowired
    private PollRepository pollRepository;

    public void deletePoll(Long pollId) {
        if (!pollRepository.existsById(pollId)) {
            throw new RuntimeException("Poll not found with id: " + pollId);
        }
        pollRepository.deleteById(pollId);
    }
}