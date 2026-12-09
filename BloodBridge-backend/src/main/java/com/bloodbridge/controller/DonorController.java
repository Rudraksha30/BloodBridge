package com.bloodbridge.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbridge.dto.DonorAvailabilityRequest;
import com.bloodbridge.dto.DonorBadgeResponse;
import com.bloodbridge.dto.DonorProfileResponse;
import com.bloodbridge.service.DonorService;

@RestController
@RequestMapping("/api/donors")
public class DonorController {

    private final DonorService donorService;

    public DonorController(DonorService donorService) {
        this.donorService = donorService;
    }

    @GetMapping
    public String getDonorMessage() {
        return "Donor API is working. JWT authentication successful.";
    }

    @GetMapping("/profile")
    public DonorProfileResponse getDonorProfile(
            @AuthenticationPrincipal Jwt jwt) {

        String email = jwt.getSubject();

        return donorService.getDonorProfile(email);
    }

    @PatchMapping("/availability")
    public DonorProfileResponse updateAvailability(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody DonorAvailabilityRequest request) {

        String email = jwt.getSubject();

        return donorService.updateAvailability(
                email,
                request.getAvailabilityStatus()
        );
    }

    @GetMapping("/badges")
    public List<DonorBadgeResponse> getMyBadges(
            @AuthenticationPrincipal Jwt jwt) {

        return donorService.getMyBadges(jwt.getSubject());
    }
}
