package com.bloodbridge.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DonorProfileResponse {

    private Long donorId;
    private String fullName;
    private String email;
    private String phoneNumber;

    private LocalDate dateOfBirth;
    private String bloodGroup;
    private BigDecimal weightKg;
    private BigDecimal heightCm;

    private String localityName;
    private String cityName;
    private String stateName;
    private String countryName;
    private String pincode;

    private String availabilityStatus;
    private Integer reliabilityScore;
    private LocalDate lastDonationDate;
    private LocalDate temporarilyDeferredUntil;

    public DonorProfileResponse(
            Long donorId,
            String fullName,
            String email,
            String phoneNumber,
            LocalDate dateOfBirth,
            String bloodGroup,
            BigDecimal weightKg,
            BigDecimal heightCm,
            String localityName,
            String cityName,
            String stateName,
            String countryName,
            String pincode,
            String availabilityStatus,
            Integer reliabilityScore,
            LocalDate lastDonationDate,
            LocalDate temporarilyDeferredUntil) {

        this.donorId = donorId;
        this.fullName = fullName;
        this.email = email;
        this.phoneNumber = phoneNumber;
        this.dateOfBirth = dateOfBirth;
        this.bloodGroup = bloodGroup;
        this.weightKg = weightKg;
        this.heightCm = heightCm;
        this.localityName = localityName;
        this.cityName = cityName;
        this.stateName = stateName;
        this.countryName = countryName;
        this.pincode = pincode;
        this.availabilityStatus = availabilityStatus;
        this.reliabilityScore = reliabilityScore;
        this.lastDonationDate = lastDonationDate;
        this.temporarilyDeferredUntil = temporarilyDeferredUntil;
    }

    public Long getDonorId() {
        return donorId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public String getLocalityName() {
        return localityName;
    }

    public String getCityName() {
        return cityName;
    }

    public String getStateName() {
        return stateName;
    }

    public String getCountryName() {
        return countryName;
    }

    public String getPincode() {
        return pincode;
    }

    public String getAvailabilityStatus() {
        return availabilityStatus;
    }

    public Integer getReliabilityScore() {
        return reliabilityScore;
    }

    public LocalDate getLastDonationDate() {
        return lastDonationDate;
    }

    public LocalDate getTemporarilyDeferredUntil() {
        return temporarilyDeferredUntil;
    }
}
