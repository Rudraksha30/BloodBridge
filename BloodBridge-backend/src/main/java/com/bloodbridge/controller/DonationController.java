package com.bloodbridge.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import com.bloodbridge.dto.DonationCompletionResponse;
import com.bloodbridge.dto.DonationHistoryResponse;
import com.bloodbridge.service.DonationService;
import com.bloodbridge.service.DonationHistoryService;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

	private final DonationService donationService;
	private final DonationHistoryService donationHistoryService;

	public DonationController(DonationService donationService, DonationHistoryService donationHistoryService) {

		this.donationService = donationService;
		this.donationHistoryService = donationHistoryService;
	}

	// Hospital: Complete a donation.
	@PostMapping("/complete/{responseId}")
	public DonationCompletionResponse completeDonation(@AuthenticationPrincipal Jwt jwt,
			@PathVariable Long responseId) {

		return donationService.completeDonation(jwt.getSubject(), responseId);
	}

	// Donor: View personal donation history.
	@GetMapping("/history")
	public List<DonationHistoryResponse> getDonationHistory(@AuthenticationPrincipal Jwt jwt) {

		return donationHistoryService.getDonationHistory(jwt.getSubject());
	}
}