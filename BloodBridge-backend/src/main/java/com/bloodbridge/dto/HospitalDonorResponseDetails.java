package com.bloodbridge.dto;

import java.time.LocalDateTime;

public class HospitalDonorResponseDetails {

	private Long responseId;
	private Long donorId;
	private String donorName;
	private String donorBloodGroup;
	private String localityName;
	private String cityName;
	private String responseStatus;
	private LocalDateTime invitedAt;
	private LocalDateTime respondedAt;

	// No-show tracking
	private String noShowStatus;
	private LocalDateTime noShowReportedAt;

	public Long getResponseId() {
		return responseId;
	}

	public void setResponseId(Long responseId) {
		this.responseId = responseId;
	}

	public Long getDonorId() {
		return donorId;
	}

	public void setDonorId(Long donorId) {
		this.donorId = donorId;
	}

	public String getDonorName() {
		return donorName;
	}

	public void setDonorName(String donorName) {
		this.donorName = donorName;
	}

	public String getDonorBloodGroup() {
		return donorBloodGroup;
	}

	public void setDonorBloodGroup(String donorBloodGroup) {
		this.donorBloodGroup = donorBloodGroup;
	}

	public String getLocalityName() {
		return localityName;
	}

	public void setLocalityName(String localityName) {
		this.localityName = localityName;
	}

	public String getCityName() {
		return cityName;
	}

	public void setCityName(String cityName) {
		this.cityName = cityName;
	}

	public String getResponseStatus() {
		return responseStatus;
	}

	public void setResponseStatus(String responseStatus) {
		this.responseStatus = responseStatus;
	}

	public LocalDateTime getInvitedAt() {
		return invitedAt;
	}

	public void setInvitedAt(LocalDateTime invitedAt) {
		this.invitedAt = invitedAt;
	}

	public LocalDateTime getRespondedAt() {
		return respondedAt;
	}

	public void setRespondedAt(LocalDateTime respondedAt) {
		this.respondedAt = respondedAt;
	}

	public String getNoShowStatus() {
		return noShowStatus;
	}

	public void setNoShowStatus(String noShowStatus) {
		this.noShowStatus = noShowStatus;
	}

	public LocalDateTime getNoShowReportedAt() {
		return noShowReportedAt;
	}

	public void setNoShowReportedAt(LocalDateTime noShowReportedAt) {
		this.noShowReportedAt = noShowReportedAt;
	}
}