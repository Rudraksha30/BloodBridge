package com.bloodbridge.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class NoShowExplanationRequest {

    @NotBlank(message = "Please provide an explanation.")
    @Size(max = 1000, message = "Explanation cannot exceed 1000 characters.")
    private String explanation;

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }
}
