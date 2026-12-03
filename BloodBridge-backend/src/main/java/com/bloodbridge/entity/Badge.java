package com.bloodbridge.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "badges")
public class Badge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "badge_id")
    private Long badgeId;

    @Column(name = "badge_name", length = 100, nullable = false)
    private String badgeName;

    @Column(name = "description", length = 255)
    private String description;

    @Column(name = "donation_milestone", nullable = false, unique = true)
    private Integer donationMilestone;


    // Getters and Setters

    public Long getBadgeId() {
        return badgeId;
    }

    public void setBadgeId(Long badgeId) {
        this.badgeId = badgeId;
    }

    public String getBadgeName() {
        return badgeName;
    }

    public void setBadgeName(String badgeName) {
        this.badgeName = badgeName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDonationMilestone() {
        return donationMilestone;
    }

    public void setDonationMilestone(Integer donationMilestone) {
        this.donationMilestone = donationMilestone;
    }
}
