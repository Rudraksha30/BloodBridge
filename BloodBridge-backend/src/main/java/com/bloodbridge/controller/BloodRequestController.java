package com.bloodbridge.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;

import jakarta.validation.Valid;

import com.bloodbridge.dto.BloodRequestCreateRequest;
import com.bloodbridge.dto.BloodRequestResponse;
import com.bloodbridge.dto.DonorInvitationRequest;
import com.bloodbridge.dto.DonorInvitationResponse;
import com.bloodbridge.dto.PotentialDonorResponse;
import com.bloodbridge.dto.HospitalDonorResponseDetails;

import com.bloodbridge.service.BloodRequestService;
import com.bloodbridge.service.DonorInvitationService;
import com.bloodbridge.service.DonorMatchingService;
import com.bloodbridge.service.HospitalResponseTrackingService;
import com.bloodbridge.service.NoShowService;

@RestController
@RequestMapping("/api/blood-requests")
public class BloodRequestController {

	private final BloodRequestService bloodRequestService;
	private final DonorMatchingService donorMatchingService;
	private final DonorInvitationService donorInvitationService;
	private final HospitalResponseTrackingService hospitalResponseTrackingService;
	private final NoShowService noShowService;

	public BloodRequestController(BloodRequestService bloodRequestService, DonorMatchingService donorMatchingService,
			DonorInvitationService donorInvitationService,
			HospitalResponseTrackingService hospitalResponseTrackingService, NoShowService noShowService) {

		this.bloodRequestService = bloodRequestService;
		this.donorMatchingService = donorMatchingService;
		this.donorInvitationService = donorInvitationService;
		this.hospitalResponseTrackingService = hospitalResponseTrackingService;
		this.noShowService = noShowService;
	}

	@PostMapping
	public BloodRequestResponse createRequest(@AuthenticationPrincipal Jwt jwt,
			@Valid @RequestBody BloodRequestCreateRequest request) {

		return bloodRequestService.createRequest(jwt.getSubject(), request);
	}

	@GetMapping("/my")
	public List<BloodRequestResponse> getMyRequests(@AuthenticationPrincipal Jwt jwt) {

		return bloodRequestService.getMyRequests(jwt.getSubject());
	}

	@GetMapping("/{requestId}/potential-donors")
	public List<PotentialDonorResponse> getPotentialDonors(@AuthenticationPrincipal Jwt jwt,
			@PathVariable Long requestId, @RequestParam(defaultValue = "10") double radiusKm) {

		return donorMatchingService.findPotentialDonors(jwt.getSubject(), requestId, radiusKm);
	}

	@PostMapping("/{requestId}/invitations")
	public DonorInvitationResponse inviteDonor(@AuthenticationPrincipal Jwt jwt, @PathVariable Long requestId,
			@Valid @RequestBody DonorInvitationRequest request) {

		return donorInvitationService.inviteDonor(jwt.getSubject(), requestId, request.getDonorId());
	}

	@GetMapping("/{requestId}/responses")
	public List<HospitalDonorResponseDetails> getRequestResponses(@AuthenticationPrincipal Jwt jwt,
			@PathVariable Long requestId) {

		return hospitalResponseTrackingService.getRequestResponses(jwt.getSubject(), requestId);
	}

	// Report an accepted donor invitation as a no-show.
	@PostMapping("/{requestId}/responses/{responseId}/no-show")
	public String reportNoShow(@AuthenticationPrincipal Jwt jwt, @PathVariable Long requestId,
			@PathVariable Long responseId) {

		return noShowService.reportNoShow(jwt.getSubject(), requestId, responseId);
	}
}