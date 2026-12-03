package com.bloodbridge.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class BloodRequestCreateRequest {

    @NotBlank(message = "Blood group is required.")
    @Pattern(
        regexp = "A\\+|A-|B\\+|B-|AB\\+|AB-|O\\+|O-",
        message = "Please select a valid blood group."
    )
    private String bloodGroup;

    @NotNull(message = "Units required is mandatory.")
    @Min(value = 1, message = "At least one unit is required.")
    private Integer unitsRequired;

    @NotBlank(message = "Priority is required.")
    @Pattern(
        regexp = "LOW|MEDIUM|HIGH|CRITICAL",
        message = "Priority must be LOW, MEDIUM, HIGH, or CRITICAL."
    )
    private String priority;

    @NotNull(message = "Required-by date and time are mandatory.")
    @Future(message = "Required-by date and time must be in the future.")
    private LocalDateTime requiredBy;

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public Integer getUnitsRequired() {
        return unitsRequired;
    }

    public void setUnitsRequired(Integer unitsRequired) {
        this.unitsRequired = unitsRequired;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public LocalDateTime getRequiredBy() {
        return requiredBy;
    }

    public void setRequiredBy(LocalDateTime requiredBy) {
        this.requiredBy = requiredBy;
    }
}
