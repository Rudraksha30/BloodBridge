package com.bloodbridge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class DonorResponseUpdateRequest {

    @NotBlank(message = "Response status is required.")
    @Pattern(
        regexp = "ACCEPTED|DECLINED",
        message = "Response status must be ACCEPTED or DECLINED."
    )
    private String responseStatus;

    public String getResponseStatus() {
        return responseStatus;
    }

    public void setResponseStatus(String responseStatus) {
        this.responseStatus = responseStatus;
    }
}
