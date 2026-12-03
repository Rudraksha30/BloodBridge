package com.bloodbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "certificates")
public class Certificate {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "certificate_id")
	private Long certificateId;

	@OneToOne
	@JoinColumn(name = "donation_id", nullable = false, unique = true)
	private Donation donation;

	@ManyToOne
	@JoinColumn(name = "donor_id", nullable = false)
	private Donor donor;

	@Column(name = "certificate_number", length = 100, unique = true, nullable = false)
	private String certificateNumber;

	@Column(name = "file_path", length = 255)
	private String filePath;

	@Column(name = "issued_at")
	private LocalDateTime issuedAt;

	// Automatically set issue time

	@PrePersist
	protected void onCreate() {
		issuedAt = LocalDateTime.now();
	}

	// Getters and Setters

	public Long getCertificateId() {
		return certificateId;
	}

	public void setCertificateId(Long certificateId) {
		this.certificateId = certificateId;
	}

	public Donation getDonation() {
		return donation;
	}

	public void setDonation(Donation donation) {
		this.donation = donation;
	}

	public Donor getDonor() {
		return donor;
	}

	public void setDonor(Donor donor) {
		this.donor = donor;
	}

	public String getCertificateNumber() {
		return certificateNumber;
	}

	public void setCertificateNumber(String certificateNumber) {
		this.certificateNumber = certificateNumber;
	}

	public String getFilePath() {
		return filePath;
	}

	public void setFilePath(String filePath) {
		this.filePath = filePath;
	}

	public LocalDateTime getIssuedAt() {
		return issuedAt;
	}
}
