package com.bloodbridge.dto;

import java.time.LocalDateTime;

public class AdminActivityResponse {

	private Long logId;
	private String adminName;
	private String adminEmail;
	private String action;
	private String entityType;
	private Long entityId;
	private LocalDateTime createdAt;

	public AdminActivityResponse(Long logId, String adminName, String adminEmail, String action, String entityType,
			Long entityId, LocalDateTime createdAt) {
		this.logId = logId;
		this.adminName = adminName;
		this.adminEmail = adminEmail;
		this.action = action;
		this.entityType = entityType;
		this.entityId = entityId;
		this.createdAt = createdAt;
	}

	public Long getLogId() {
		return logId;
	}

	public String getAdminName() {
		return adminName;
	}

	public String getAdminEmail() {
		return adminEmail;
	}

	public String getAction() {
		return action;
	}

	public String getEntityType() {
		return entityType;
	}

	public Long getEntityId() {
		return entityId;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
}