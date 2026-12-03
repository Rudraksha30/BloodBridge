package com.bloodbridge.controller;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbridge.dto.HospitalProfileResponse;
import com.bloodbridge.service.HospitalService;

@RestController
@RequestMapping("/api/hospitals")
public class HospitalController {

    private final HospitalService hospitalService;

    public HospitalController(HospitalService hospitalService) {
        this.hospitalService = hospitalService;
    }

    @GetMapping("/test")
    public String testHospitalAccess() {
        return "Hospital API is working. Hospital authorization successful.";
    }

    @GetMapping("/profile")
    public HospitalProfileResponse getHospitalProfile(
            @AuthenticationPrincipal Jwt jwt) {

        String email = jwt.getSubject();

        return hospitalService.getHospitalProfile(email);
    }
}
