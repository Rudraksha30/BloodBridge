package com.bloodbridge.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hospitals")
public class HospitalController {

	@GetMapping("/test")
	public String testHospitalAccess() {
		return "Hospital API is working. Hospital authorization successful.";
	}
}
