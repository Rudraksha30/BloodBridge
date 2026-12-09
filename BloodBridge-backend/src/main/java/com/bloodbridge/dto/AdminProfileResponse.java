package com.bloodbridge.dto;

public class AdminProfileResponse {

	private Long userId;
	private String fullName;
	private String email;
	private String phoneNumber;
	private String role;
	private String accountStatus;

	public AdminProfileResponse(Long userId, String fullName, String email, String phoneNumber, String role,
			String accountStatus) {
		this.userId = userId;
		this.fullName = fullName;
		this.email = email;
		this.phoneNumber = phoneNumber;
		this.role = role;
		this.accountStatus = accountStatus;
	}

	public Long getUserId() {
		return userId;
	}

	public String getFullName() {
		return fullName;
	}

	public String getEmail() {
		return email;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public String getRole() {
		return role;
	}

	public String getAccountStatus() {
		return accountStatus;
	}
}