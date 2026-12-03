package com.bloodbridge.controller;

import org.springframework.web.bind.annotation.PostMapping;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.bloodbridge.dto.LoginRequest;
import com.bloodbridge.dto.AuthResponse;
import com.bloodbridge.service.UserService;
import com.bloodbridge.dto.DonorRegistrationRequest;
import com.bloodbridge.dto.HospitalRegistrationRequest;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final UserService userService;

	public AuthController(UserService userService) {
		this.userService = userService;
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		return userService.login(request);
	}

	@PostMapping("/register/donor")
	public AuthResponse registerDonor(@Valid @RequestBody DonorRegistrationRequest request) {

		return userService.registerDonor(request);
	}

	@PostMapping("/register/hospital")
	public AuthResponse registerHospital(@Valid @RequestBody HospitalRegistrationRequest request) {

		return userService.registerHospital(request);
	}

}
