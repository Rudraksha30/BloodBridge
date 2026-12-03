package com.bloodbridge.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.bloodbridge.dto.AdminHospitalResponse;
import com.bloodbridge.service.AdminService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final AdminService adminService;

	public AdminController(AdminService adminService) {
		this.adminService = adminService;
	}

	@GetMapping("/test")
	public String testAdminAccess() {
		return "Admin API is working. Admin authorization successful.";
	}

	@GetMapping("/hospitals/pending")
	public List<AdminHospitalResponse> getPendingHospitals() {
		return adminService.getPendingHospitals();
	}

	@PatchMapping("/hospitals/{hospitalId}/approve")
	public AdminHospitalResponse approveHospital(@PathVariable Long hospitalId) {

		return adminService.approveHospital(hospitalId);
	}

	@PatchMapping("/hospitals/{hospitalId}/reject")
	public AdminHospitalResponse rejectHospital(@PathVariable Long hospitalId,
			@RequestBody Map<String, String> request) {

		return adminService.rejectHospital(hospitalId, request.get("rejectionReason"));
	}
}
