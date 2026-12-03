package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.ScoreHistory;

public interface ScoreHistoryRepository extends JpaRepository<ScoreHistory, Long> {

}
