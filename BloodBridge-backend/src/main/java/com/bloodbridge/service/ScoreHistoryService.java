package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.ScoreHistoryRepository;

@Service
public class ScoreHistoryService {

    private final ScoreHistoryRepository scoreHistoryRepository;

    public ScoreHistoryService(ScoreHistoryRepository scoreHistoryRepository) {
        this.scoreHistoryRepository = scoreHistoryRepository;
    }

}
