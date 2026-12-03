package com.bloodbridge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class DonorAvailabilityRequest {

    @NotBlank(message = "Availability status is required.")
    @Pattern(
        regexp = "AVAILABLE|UNAVAILABLE",
        message = "Availability must be AVAILABLE or UNAVAILABLE."
    )
    private String availabilityStatus;

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public void setAvailabilityStatus(String availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }
}
