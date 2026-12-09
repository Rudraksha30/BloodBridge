package com.bloodbridge.dto;

import java.time.LocalDate;

public class DonationCompletionResponse {

	private Long donationId;
	private Long donorId;
	private Long requestId;
	private LocalDate donationDate;
	private String verificationStatus;
	private Integer previousScore;
	private Integer newScore;
	private Integer pointsAdded;
	private String message;

	public Long getDonationId() {
		return donationId;
	}

	public void setDonationId(Long donationId) {
		this.donationId = donationId;
	}

	public Long getDonorId() {
		return donorId;
	}

	public void setDonorId(Long donorId) {
		this.donorId = donorId;
	}

	public Long getRequestId() {
		return requestId;
	}

	public void setRequestId(Long requestId) {
		this.requestId = requestId;
	}

	public LocalDate getDonationDate() {
		return donationDate;
	}

	public void setDonationDate(LocalDate donationDate) {
		this.donationDate = donationDate;
	}

	public String getVerificationStatus() {
		return verificationStatus;
	}

	public void setVerificationStatus(String verificationStatus) {
		this.verificationStatus = verificationStatus;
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

	public Integer getPointsAdded() {
		return pointsAdded;
	}

	public void setPointsAdded(Integer pointsAdded) {
		this.pointsAdded = pointsAdded;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}
}
