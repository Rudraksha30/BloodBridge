package com.bloodbridge.dto;

import java.time.LocalDateTime;

public class ScoreHistoryResponse {

    private Long scoreHistoryId;
    private Integer changeAmount;
    private String reason;
    private Integer previousScore;
    private Integer newScore;
    private LocalDateTime createdAt;

    public Long getScoreHistoryId() {
        return scoreHistoryId;
    }

    public void setScoreHistoryId(Long scoreHistoryId) {
        this.scoreHistoryId = scoreHistoryId;
    }

    public Integer getChangeAmount() {
        return changeAmount;
    }

    public void setChangeAmount(Integer changeAmount) {
        this.changeAmount = changeAmount;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Integer getPreviousScore() {
        return previousScore;
    }

    public void setPreviousScore(Integer previousScore) {
        this.previousScore = previousScore;
    }

    public Integer getNewScore() {
        return newScore;
    }

    public void setNewScore(Integer newScore) {
        this.newScore = newScore;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
