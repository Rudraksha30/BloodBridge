package com.bloodbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "score_history")
public class ScoreHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "score_history_id")
    private Long scoreHistoryId;

    @ManyToOne
    @JoinColumn(name = "donor_id", nullable = false)
    private Donor donor;

    @Column(name = "change_amount", nullable = false)
    private Integer changeAmount;

    @Column(name = "reason", length = 255, nullable = false)
    private String reason;

    @Column(name = "previous_score", nullable = false)
    private Integer previousScore;

    @Column(name = "new_score", nullable = false)
    private Integer newScore;

    @Column(name = "created_at")
    private LocalDateTime createdAt;


    // Automatically set creation time

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }


    // Getters and Setters

    public Long getScoreHistoryId() {
        return scoreHistoryId;
    }

    public void setScoreHistoryId(Long scoreHistoryId) {
        this.scoreHistoryId = scoreHistoryId;
    }

    public Donor getDonor() {
        return donor;
    }

    public void setDonor(Donor donor) {
        this.donor = donor;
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
}
