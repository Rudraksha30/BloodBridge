package com.bloodbridge.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class DonationHistoryResponse {

	private Long donationId;
	private Long requestId;
	private String hospitalName;
	private String bloodGroup;
	private LocalDate donationDate;
	private String verificationStatus;

	private Long certificateId;
	private String certificateNumber;
	private LocalDateTime certificateIssuedAt;

	public Long getDonationId() {
		return donationId;
	}

	public void setDonationId(Long donationId) {
		this.donationId = donationId;
	}

	public Long getRequestId() {
		return requestId;
	}

	public void setRequestId(Long requestId) {
		this.requestId = requestId;
	}

	public String getHospitalName() {
		return hospitalName;
	}

	public void setHospitalName(String hospitalName) {
		this.hospitalName = hospitalName;
	}

	public String getBloodGroup() {
		return bloodGroup;
	}

	public void setBloodGroup(String bloodGroup) {
		this.bloodGroup = bloodGroup;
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

	public Long getCertificateId() {
		return certificateId;
	}

	public void setCertificateId(Long certificateId) {
		this.certificateId = certificateId;
	}

	public String getCertificateNumber() {
		return certificateNumber;
	}

	public void setCertificateNumber(String certificateNumber) {
		this.certificateNumber = certificateNumber;
	}

	public LocalDateTime getCertificateIssuedAt() {
		return certificateIssuedAt;
	}

	public void setCertificateIssuedAt(LocalDateTime certificateIssuedAt) {
		this.certificateIssuedAt = certificateIssuedAt;
	}
}