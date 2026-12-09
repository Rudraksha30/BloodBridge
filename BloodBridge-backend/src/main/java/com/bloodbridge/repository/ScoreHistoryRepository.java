package com.bloodbridge.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloodbridge.entity.ScoreHistory;

public interface ScoreHistoryRepository
        extends JpaRepository<ScoreHistory, Long> {

    List<ScoreHistory> findByDonor_DonorIdOrderByCreatedAtDesc(
            Long donorId
    );
}
