package com.bloodbridge.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.bloodbridge.dto.LocationOptionResponse;
import com.bloodbridge.service.LocationService;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping("/countries")
    public List<LocationOptionResponse> getCountries() {
        return locationService.getCountries();
    }

    @GetMapping("/states")
    public List<LocationOptionResponse> getStates(
            @RequestParam Long countryId) {
        return locationService.getStates(countryId);
    }

    @GetMapping("/cities")
    public List<LocationOptionResponse> getCities(
            @RequestParam Long stateId) {
        return locationService.getCities(stateId);
    }

    @GetMapping("/localities")
    public List<LocationOptionResponse> getLocalities(
            @RequestParam Long cityId) {
        return locationService.getLocalities(cityId);
    }
}
