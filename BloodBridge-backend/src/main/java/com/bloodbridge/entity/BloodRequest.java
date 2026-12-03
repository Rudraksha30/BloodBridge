package com.bloodbridge.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "blood_requests")
public class BloodRequest {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "request_id")
	private Long requestId;

	@ManyToOne
	@JoinColumn(name = "hospital_id", nullable = false)
	private Hospital hospital;

	@Column(name = "blood_group", length = 5, nullable = false)
	private String bloodGroup;

	@Column(name = "units_required", nullable = false)
	private Integer unitsRequired;

	@Column(name = "priority", length = 20, nullable = false)
	private String priority;

	@Column(name = "required_by", nullable = false)
	private LocalDateTime requiredBy;

	@Column(name = "request_status", length = 30, nullable = false)
	private String requestStatus = "OPEN";

	@Column(name = "created_at")
	private LocalDateTime createdAt;

	@Column(name = "expires_at")
	private LocalDateTime expiresAt;

	@Column(name = "updated_at")
	private LocalDateTime updatedAt;

	// Automatically set timestamps

	@PrePersist
	protected void onCreate() {
		createdAt = LocalDateTime.now();
		updatedAt = LocalDateTime.now();
	}

	@PreUpdate
	protected void onUpdate() {
		updatedAt = LocalDateTime.now();
	}

	// Getters and Setters

	public Long getRequestId() {
		return requestId;
	}

	public void setRequestId(Long requestId) {
		this.requestId = requestId;
	}

	public Hospital getHospital() {
		return hospital;
	}

	public void setHospital(Hospital hospital) {
		this.hospital = hospital;
	}

	public String getBloodGroup() {
		return bloodGroup;
	}

	public void setBloodGroup(String bloodGroup) {
		this.bloodGroup = bloodGroup;
	}

	public Integer getUnitsRequired() {
		return unitsRequired;
	}

	public void setUnitsRequired(Integer unitsRequired) {
		this.unitsRequired = unitsRequired;
	}

	public String getPriority() {
		return priority;
	}

	public void setPriority(String priority) {
		this.priority = priority;
	}

	public LocalDateTime getRequiredBy() {
		return requiredBy;
	}

	public void setRequiredBy(LocalDateTime requiredBy) {
		this.requiredBy = requiredBy;
	}

	public String getRequestStatus() {
		return requestStatus;
	}

	public void setRequestStatus(String requestStatus) {
		this.requestStatus = requestStatus;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public LocalDateTime getExpiresAt() {
		return expiresAt;
	}

	public void setExpiresAt(LocalDateTime expiresAt) {
		this.expiresAt = expiresAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
}
