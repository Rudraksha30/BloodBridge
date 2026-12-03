package com.bloodbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "donor_badges", uniqueConstraints = { @UniqueConstraint(columnNames = { "donor_id", "badge_id" }) })
public class DonorBadge {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "donor_badge_id")
	private Long donorBadgeId;

	@ManyToOne
	@JoinColumn(name = "donor_id", nullable = false)
	private Donor donor;

	@ManyToOne
	@JoinColumn(name = "badge_id", nullable = false)
	private Badge badge;

	@Column(name = "earned_at")
	private LocalDateTime earnedAt;

	// Automatically set earning time

	@PrePersist
	protected void onCreate() {
		earnedAt = LocalDateTime.now();
	}

	// Getters and Setters

	public Long getDonorBadgeId() {
		return donorBadgeId;
	}

	public void setDonorBadgeId(Long donorBadgeId) {
		this.donorBadgeId = donorBadgeId;
	}

	public Donor getDonor() {
		return donor;
	}

	public void setDonor(Donor donor) {
		this.donor = donor;
	}

	public Badge getBadge() {
		return badge;
	}

	public void setBadge(Badge badge) {
		this.badge = badge;
	}

	public LocalDateTime getEarnedAt() {
		return earnedAt;
	}
}
