package com.bloodbridge.dto;

import jakarta.validation.constraints.NotNull;

public class DonorInvitationRequest {

    @NotNull(message = "Donor ID is required.")
    private Long donorId;

    public Long getDonorId() {
        return donorId;
    }

    public void setDonorId(Long donorId) {
        this.donorId = donorId;
    }
}
