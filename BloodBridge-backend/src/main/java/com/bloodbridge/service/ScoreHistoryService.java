package com.bloodbridge.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.ScoreHistoryResponse;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.ScoreHistory;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.ScoreHistoryRepository;

@Service
public class ScoreHistoryService {

    private final DonorRepository donorRepository;
    private final ScoreHistoryRepository scoreHistoryRepository;

    public ScoreHistoryService(
            DonorRepository donorRepository,
            ScoreHistoryRepository scoreHistoryRepository) {

        this.donorRepository = donorRepository;
        this.scoreHistoryRepository = scoreHistoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ScoreHistoryResponse> getMyScoreHistory(String email) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Donor profile not found."
                ));

        List<ScoreHistory> historyRecords =
                scoreHistoryRepository
                        .findByDonor_DonorIdOrderByCreatedAtDesc(
                                donor.getDonorId()
                        );

        return historyRecords.stream().map(history -> {

            ScoreHistoryResponse response =
                    new ScoreHistoryResponse();

            response.setScoreHistoryId(
                    history.getScoreHistoryId()
            );

            response.setChangeAmount(
                    history.getChangeAmount()
            );

            response.setReason(history.getReason());

            response.setPreviousScore(
                    history.getPreviousScore()
            );

            response.setNewScore(
                    history.getNewScore()
            );

            response.setCreatedAt(history.getCreatedAt());

            return response;

        }).toList();
    }
}
