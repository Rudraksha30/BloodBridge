package com.bloodbridge.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.bloodbridge.dto.DonorInvitationDetailsResponse;
import com.bloodbridge.dto.DonorResponseUpdateRequest;
import com.bloodbridge.service.DonorResponseService;

@RestController
@RequestMapping("/api/donors/invitations")
public class DonorResponseController {

    private final DonorResponseService donorResponseService;

    public DonorResponseController(
            DonorResponseService donorResponseService) {

        this.donorResponseService = donorResponseService;
    }

    @GetMapping
    public List<DonorInvitationDetailsResponse> getMyInvitations(
            @AuthenticationPrincipal Jwt jwt) {

        return donorResponseService.getMyInvitations(
                jwt.getSubject()
        );
    }

    @PatchMapping("/{responseId}")
    public DonorInvitationDetailsResponse updateInvitationResponse(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long responseId,
            @Valid @RequestBody DonorResponseUpdateRequest request) {

        return donorResponseService.updateInvitationResponse(
                jwt.getSubject(),
                responseId,
                request
        );
    }
}
