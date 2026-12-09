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
import com.bloodbridge.dto.AdminDashboardStats;
import com.bloodbridge.dto.AdminDonorResponse;
import org.springframework.web.bind.annotation.RequestParam;
import com.bloodbridge.dto.AdminHospitalManagementResponse;
import com.bloodbridge.dto.AdminDonationResponse;
import com.bloodbridge.dto.AdminActivityResponse;
import com.bloodbridge.dto.AdminProfileResponse;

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

	// Get appeals waiting for admin review.
	@GetMapping("/appeals/pending")
	public List<?> getPendingAppeals() {
		return adminService.getPendingAppeals();
	}

	// Approve a donor's explanation.
	@PatchMapping("/appeals/{appealId}/approve")
	public Object approveAppeal(@PathVariable Long appealId) {
		return adminService.approveAppeal(appealId);
	}

	// Reject a donor's explanation.
	@PatchMapping("/appeals/{appealId}/reject")
	public Object rejectAppeal(@PathVariable Long appealId) {
		return adminService.rejectAppeal(appealId);
	}

	@GetMapping("/dashboard/stats")
	public AdminDashboardStats getDashboardStats() {
		return adminService.getDashboardStats();
	}

	// ---------------- DONOR MANAGEMENT ----------------

	@GetMapping("/donors")
	public List<AdminDonorResponse> getAllDonors() {
		return adminService.getAllDonors();
	}

	@GetMapping("/donors/search")
	public List<AdminDonorResponse> searchAndFilterDonors(@RequestParam(required = false) String search,
			@RequestParam(required = false) String bloodGroup,
			@RequestParam(required = false) String availabilityStatus,
			@RequestParam(required = false) String accountStatus) {

		return adminService.searchAndFilterDonors(search, bloodGroup, availabilityStatus, accountStatus);
	}

	@GetMapping("/donors/{donorId}")
	public AdminDonorResponse getDonorDetails(@PathVariable Long donorId) {

		return adminService.getDonorDetails(donorId);
	}

	@PatchMapping("/donors/{donorId}/status")
	public AdminDonorResponse updateDonorAccountStatus(@PathVariable Long donorId,
			@RequestBody Map<String, String> request) {

		return adminService.updateDonorAccountStatus(donorId, request.get("accountStatus"));
	}

	// Hospital Management

	@GetMapping("/hospitals")
	public List<AdminHospitalManagementResponse> getAllHospitals() {
		return adminService.getAllHospitals();
	}

	@GetMapping("/hospitals/search")
	public List<AdminHospitalManagementResponse> searchAndFilterHospitals(@RequestParam(required = false) String search,
			@RequestParam(required = false) String verificationStatus) {

		return adminService.searchAndFilterHospitals(search, verificationStatus);
	}

	@GetMapping("/hospitals/{hospitalId}")
	public AdminHospitalManagementResponse getHospitalManagementDetails(@PathVariable Long hospitalId) {

		return adminService.getHospitalManagementDetails(hospitalId);
	}

	// Donation Monitoring
	@GetMapping("/donations")
	public List<AdminDonationResponse> getAllDonations() {
		return adminService.getAllDonations();
	}

	@GetMapping("/donations/search")
	public List<AdminDonationResponse> searchAndFilterDonations(@RequestParam(required = false) String search,
			@RequestParam(required = false) String verificationStatus,
			@RequestParam(required = false) String donationSource) {

		return adminService.searchAndFilterDonations(search, verificationStatus, donationSource);
	}

	@GetMapping("/activity-logs")
	public List<AdminActivityResponse> getAdminActivityLogs() {
		return adminService.getAdminActivityLogs();
	}

	// ---------------- ADMIN PROFILE ----------------

	@GetMapping("/profile")
	public AdminProfileResponse getAdminProfile() {
		return adminService.getAdminProfile();
	}

	@PatchMapping("/profile")
	public AdminProfileResponse updateAdminProfile(@RequestBody Map<String, String> request) {

		return adminService.updateAdminProfile(request.get("fullName"), request.get("phoneNumber"));
	}

	@PatchMapping("/change-password")
	public Map<String, String> changeAdminPassword(@RequestBody Map<String, String> request) {

		return adminService.changeAdminPassword(request.get("currentPassword"), request.get("newPassword"),
				request.get("confirmPassword"));
	}

}
