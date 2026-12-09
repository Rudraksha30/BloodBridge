package com.bloodbridge.dto;

import java.time.LocalDateTime;

public class DonorBadgeResponse {

    private Long donorBadgeId;
    private String badgeName;
    private String description;
    private Integer donationMilestone;
    private LocalDateTime earnedAt;

    public DonorBadgeResponse(
            Long donorBadgeId,
            String badgeName,
            String description,
            Integer donationMilestone,
            LocalDateTime earnedAt) {

        this.donorBadgeId = donorBadgeId;
        this.badgeName = badgeName;
        this.description = description;
        this.donationMilestone = donationMilestone;
        this.earnedAt = earnedAt;
    }

    public Long getDonorBadgeId() {
        return donorBadgeId;
    }

    public String getBadgeName() {
        return badgeName;
    }

    public String getDescription() {
        return description;
    }

    public Integer getDonationMilestone() {
        return donationMilestone;
    }

    public LocalDateTime getEarnedAt() {
        return earnedAt;
    }
}
