package com.bloodbridge.controller;

import java.util.Map;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.bloodbridge.dto.PasswordResetRequest;
import com.bloodbridge.dto.VerifyOtpRequest;
import com.bloodbridge.dto.ResetPasswordRequest;
import com.bloodbridge.service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

	private final PasswordResetService passwordResetService;

	public PasswordResetController(PasswordResetService passwordResetService) {

		this.passwordResetService = passwordResetService;
	}

	@PostMapping("/forgot-password")
	public Map<String, String> forgotPassword(@Valid @RequestBody PasswordResetRequest request) {

		return passwordResetService.requestOtp(request);
	}

	@PostMapping("/verify-otp")
	public Map<String, String> verifyOtp(@Valid @RequestBody VerifyOtpRequest request) {

		return passwordResetService.verifyOtp(request);
	}

	@PostMapping("/reset-password")
	public Map<String, String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {

		return passwordResetService.resetPassword(request);
	}
}