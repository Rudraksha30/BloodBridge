package com.bloodbridge.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public class RegisterRequest {

	@NotBlank
	@Size(max = 100)
	private String fullName;

	@NotBlank
	@Email
	@Size(max = 150)
	private String email;

	@NotBlank
	@Size(min = 8, max = 100)
	@Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9])(?!.*\\s).{8,100}$", 
	message = "Password must contain uppercase, lowercase, number and special character")
	private String password;

	@NotBlank
	@Pattern(regexp = "^[0-9]{10,15}$")
	private String phoneNumber;

	@NotBlank
	@Pattern(regexp = "DONOR|HOSPITAL")
	private String role;

	public String getFullName() {
		return fullName;
	}

	public void setFullName(String fullName) {
		this.fullName = fullName;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPassword() {
		return password;
	}

	public void setPassword(String password) {
		this.password = password;
	}

	public String getPhoneNumber() {
		return phoneNumber;
	}

	public void setPhoneNumber(String phoneNumber) {
		this.phoneNumber = phoneNumber;
	}

	public String getRole() {
		return role;
	}

	public void setRole(String role) {
		this.role = role;
	}
}
