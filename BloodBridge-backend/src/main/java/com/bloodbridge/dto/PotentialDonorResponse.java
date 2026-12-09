package com.bloodbridge.dto;

public class PotentialDonorResponse {

    private Long donorId;
    private String bloodGroup;
    private String localityName;
    private String cityName;
    private String stateName;

    private Double distanceKm;
    private Boolean withinSearchRadius;

    public Long getDonorId() {
        return donorId;
    }

    public void setDonorId(Long donorId) {
        this.donorId = donorId;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public String getLocalityName() {
        return localityName;
    }

    public void setLocalityName(String localityName) {
        this.localityName = localityName;
    }

    public String getCityName() {
        return cityName;
    }

    public void setCityName(String cityName) {
        this.cityName = cityName;
    }

    public String getStateName() {
        return stateName;
    }

    public void setStateName(String stateName) {
        this.stateName = stateName;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public Boolean getWithinSearchRadius() {
        return withinSearchRadius;
    }

    public void setWithinSearchRadius(Boolean withinSearchRadius) {
        this.withinSearchRadius = withinSearchRadius;
    }
}
