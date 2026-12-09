package com.bloodbridge.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.bloodbridge.dto.AdminDashboardStats;
import com.bloodbridge.dto.AdminDonorResponse;
import com.bloodbridge.dto.AdminDonationResponse;
import com.bloodbridge.dto.AdminHospitalResponse;
import com.bloodbridge.dto.AdminHospitalManagementResponse;

import com.bloodbridge.entity.Appeal;
import com.bloodbridge.entity.AuditLog;
import com.bloodbridge.entity.Donation;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Notification;
import com.bloodbridge.entity.ScoreHistory;
import com.bloodbridge.entity.User;

import com.bloodbridge.repository.AppealRepository;
import com.bloodbridge.repository.AuditLogRepository;
import com.bloodbridge.repository.DonationRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.NotificationRepository;
import com.bloodbridge.repository.ScoreHistoryRepository;
import com.bloodbridge.repository.UserRepository;
import com.bloodbridge.dto.AdminActivityResponse;
import com.bloodbridge.dto.AdminProfileResponse;

@Service
public class AdminService {

	private final HospitalRepository hospitalRepository;
	private final UserRepository userRepository;
	private final AppealRepository appealRepository;
	private final DonorResponseRepository donorResponseRepository;
	private final DonorRepository donorRepository;
	private final NotificationRepository notificationRepository;
	private final ScoreHistoryRepository scoreHistoryRepository;
	private final DonationRepository donationRepository;
	private final AuditLogRepository auditLogRepository;
	private final PasswordEncoder passwordEncoder;

	public AdminService(HospitalRepository hospitalRepository, UserRepository userRepository,
			AppealRepository appealRepository, DonorResponseRepository donorResponseRepository,
			DonorRepository donorRepository, NotificationRepository notificationRepository,
			ScoreHistoryRepository scoreHistoryRepository, DonationRepository donationRepository,
			AuditLogRepository auditLogRepository, PasswordEncoder passwordEncoder) {

		this.hospitalRepository = hospitalRepository;
		this.userRepository = userRepository;
		this.appealRepository = appealRepository;
		this.donorResponseRepository = donorResponseRepository;
		this.donorRepository = donorRepository;
		this.notificationRepository = notificationRepository;
		this.scoreHistoryRepository = scoreHistoryRepository;
		this.donationRepository = donationRepository;
		this.auditLogRepository = auditLogRepository;
		this.passwordEncoder = passwordEncoder;
	}

	// ---------------- HOSPITAL VERIFICATION ----------------

	public List<AdminHospitalResponse> getPendingHospitals() {

		return hospitalRepository.findByVerificationStatusOrderByHospitalIdAsc("PENDING").stream()
				.map(this::convertToResponse).toList();
	}

	@Transactional
	public AdminHospitalResponse approveHospital(Long hospitalId) {

		Hospital hospital = getPendingHospital(hospitalId);
		User admin = getLoggedInAdmin();

		hospital.setVerificationStatus("VERIFIED");
		hospital.setVerifiedBy(admin.getUserId());
		hospital.setVerifiedAt(LocalDateTime.now());
		hospital.setRejectionReason(null);

		Hospital savedHospital = hospitalRepository.save(hospital);

		logAdminActivity(admin, "Approved hospital: " + hospital.getHospitalName(), "HOSPITAL",
				hospital.getHospitalId());

		return convertToResponse(savedHospital);
	}

	@Transactional
	public AdminHospitalResponse rejectHospital(Long hospitalId, String rejectionReason) {

		if (rejectionReason == null || rejectionReason.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rejection reason is required.");
		}

		Hospital hospital = getPendingHospital(hospitalId);
		User admin = getLoggedInAdmin();

		hospital.setVerificationStatus("REJECTED");
		hospital.setVerifiedBy(admin.getUserId());
		hospital.setVerifiedAt(LocalDateTime.now());
		hospital.setRejectionReason(rejectionReason.trim());

		Hospital savedHospital = hospitalRepository.save(hospital);

		logAdminActivity(admin, "Rejected hospital: " + hospital.getHospitalName(), "HOSPITAL",
				hospital.getHospitalId());

		return convertToResponse(savedHospital);
	}

	// ---------------- APPEAL REVIEW ----------------

	@Transactional(readOnly = true)
	public List<Map<String, Object>> getPendingAppeals() {

		getLoggedInAdmin();

		List<Appeal> appeals = appealRepository.findByAppealStatusOrderByCreatedAtAsc("PENDING");

		List<Map<String, Object>> responses = new ArrayList<>();

		for (Appeal appeal : appeals) {

			Donor donor = appeal.getDonor();
			DonorResponse donorResponse = appeal.getDonorResponse();

			Map<String, Object> response = new LinkedHashMap<>();

			response.put("appealId", appeal.getAppealId());
			response.put("donorId", donor.getDonorId());
			response.put("donorName", donor.getUser().getFullName());
			response.put("donorEmail", donor.getUser().getEmail());
			response.put("reliabilityScore", donor.getReliabilityScore());
			response.put("responseId", donorResponse.getResponseId());
			response.put("requestId", donorResponse.getBloodRequest().getRequestId());
			response.put("explanation", appeal.getExplanation());
			response.put("createdAt", appeal.getCreatedAt());

			responses.add(response);
		}

		return responses;
	}

	@Transactional
	public Map<String, Object> approveAppeal(Long appealId) {

		User admin = getLoggedInAdmin();

		Appeal appeal = getPendingAppealForUpdate(appealId);

		DonorResponse donorResponse = donorResponseRepository
				.findByResponseIdForUpdate(appeal.getDonorResponse().getResponseId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor response not found."));

		if (!"EXPLANATION_SUBMITTED".equals(donorResponse.getNoShowStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This donor explanation cannot be approved.");
		}

		appeal.setAppealStatus("APPROVED");
		appeal.setReviewedBy(admin.getUserId());
		appeal.setReviewedAt(LocalDateTime.now());

		donorResponse.setNoShowStatus("APPROVED");

		appealRepository.save(appeal);
		donorResponseRepository.save(donorResponse);

		logAdminActivity(admin,
				"Approved no-show appeal for donor: " + donorResponse.getDonor().getUser().getFullName(), "APPEAL",
				appeal.getAppealId());

		sendAppealNotification(donorResponse.getDonor(), "No-show explanation approved",
				"Your no-show explanation has been approved by the administrator. No reliability points have been deducted.",
				"NO_SHOW_APPEAL_APPROVED");

		return createAppealReviewResponse(appeal,
				"Your explanation was approved. No reliability points were deducted.");
	}

	@Transactional
	public Map<String, Object> rejectAppeal(Long appealId) {

		User admin = getLoggedInAdmin();

		Appeal appeal = getPendingAppealForUpdate(appealId);

		DonorResponse donorResponse = donorResponseRepository
				.findByResponseIdForUpdate(appeal.getDonorResponse().getResponseId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor response not found."));

		if (!"EXPLANATION_SUBMITTED".equals(donorResponse.getNoShowStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This donor explanation cannot be rejected.");
		}

		Donor donor = donorResponse.getDonor();

		int previousScore = donor.getReliabilityScore() == null ? 100 : donor.getReliabilityScore();

		int newScore = Math.max(0, previousScore - 10);

		appeal.setAppealStatus("REJECTED");
		appeal.setReviewedBy(admin.getUserId());
		appeal.setReviewedAt(LocalDateTime.now());

		donorResponse.setNoShowStatus("REJECTED");
		donor.setReliabilityScore(newScore);

		appealRepository.save(appeal);
		donorResponseRepository.save(donorResponse);
		donorRepository.save(donor);

		ScoreHistory history = new ScoreHistory();

		history.setDonor(donor);
		history.setChangeAmount(newScore - previousScore);
		history.setReason("DONOR_NO_SHOW");
		history.setPreviousScore(previousScore);
		history.setNewScore(newScore);

		scoreHistoryRepository.save(history);

		logAdminActivity(admin, "Rejected no-show appeal for donor: " + donor.getUser().getFullName(), "APPEAL",
				appeal.getAppealId());

		sendAppealNotification(donor, "No-show explanation rejected",
				"Your no-show explanation was rejected by the administrator. 10 reliability points have been deducted. Your current reliability score is "
						+ newScore + ".",
				"NO_SHOW_APPEAL_REJECTED");

		return createAppealReviewResponse(appeal,
				"Your explanation was rejected. 10 reliability points have been deducted.");
	}

	// ---------------- ADMIN DASHBOARD STATISTICS ----------------

	@Transactional(readOnly = true)
	public AdminDashboardStats getDashboardStats() {

		getLoggedInAdmin();

		AdminDashboardStats stats = new AdminDashboardStats();

		stats.setTotalDonors(donorRepository.count());
		stats.setTotalHospitals(hospitalRepository.count());

		stats.setPendingHospitals(hospitalRepository.findByVerificationStatusOrderByHospitalIdAsc("PENDING").size());

		stats.setPendingAppeals(appealRepository.findByAppealStatusOrderByCreatedAtAsc("PENDING").size());

		stats.setCompletedDonations(donationRepository.countByVerificationStatus("VERIFIED"));

		return stats;
	}

	// ---------------- DONOR MANAGEMENT ----------------

	@Transactional(readOnly = true)
	public List<AdminDonorResponse> getAllDonors() {

		getLoggedInAdmin();

		List<Donor> donors = donorRepository.findAllDonorsWithDetails();

		return donors.stream().map(this::convertToAdminDonorResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<AdminDonorResponse> searchAndFilterDonors(String search, String bloodGroup, String availabilityStatus,
			String accountStatus) {

		getLoggedInAdmin();

		search = normalizeFilter(search);
		bloodGroup = normalizeFilter(bloodGroup);
		availabilityStatus = normalizeFilter(availabilityStatus);
		accountStatus = normalizeFilter(accountStatus);

		List<Donor> donors = donorRepository.searchAndFilterDonors(search, bloodGroup, availabilityStatus,
				accountStatus);

		return donors.stream().map(this::convertToAdminDonorResponse).toList();
	}

	@Transactional(readOnly = true)
	public AdminDonorResponse getDonorDetails(Long donorId) {

		getLoggedInAdmin();

		Donor donor = donorRepository.findById(donorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found."));

		if (!"DONOR".equals(donor.getUser().getRole())) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found.");
		}

		return convertToAdminDonorResponse(donor);
	}

	@Transactional
	public AdminDonorResponse updateDonorAccountStatus(Long donorId, String accountStatus) {

		User admin = getLoggedInAdmin();

		Donor donor = donorRepository.findById(donorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found."));

		if (!"DONOR".equals(donor.getUser().getRole())) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found.");
		}

		if (accountStatus == null || accountStatus.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Account status is required.");
		}

		String status = accountStatus.trim().toUpperCase();

		if (!List.of("ACTIVE", "DEACTIVATED", "BLOCKED").contains(status)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid account status.");
		}

		User user = donor.getUser();

		String previousStatus = user.getAccountStatus();

		if (status.equals(previousStatus)) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Donor already has this account status.");
		}

		user.setAccountStatus(status);

		userRepository.save(user);

		logAdminActivity(admin,
				"Changed donor account status from " + previousStatus + " to " + status + " for: " + user.getFullName(),
				"DONOR", donor.getDonorId());

		return convertToAdminDonorResponse(donor);
	}

	private String normalizeFilter(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	// ---------------- HOSPITAL MANAGEMENT ----------------

	@Transactional(readOnly = true)
	public List<AdminHospitalManagementResponse> getAllHospitals() {

		getLoggedInAdmin();

		List<Hospital> hospitals = hospitalRepository.findAllHospitalsWithDetails();

		return hospitals.stream().map(this::convertToAdminHospitalManagementResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<AdminHospitalManagementResponse> searchAndFilterHospitals(String search, String verificationStatus) {

		getLoggedInAdmin();

		search = normalizeFilter(search);
		verificationStatus = normalizeFilter(verificationStatus);

		if (verificationStatus != null
				&& !List.of("PENDING", "VERIFIED", "REJECTED").contains(verificationStatus.toUpperCase())) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification status.");
		}

		if (verificationStatus != null) {
			verificationStatus = verificationStatus.toUpperCase();
		}

		List<Hospital> hospitals = hospitalRepository.searchAndFilterHospitals(search, verificationStatus);

		return hospitals.stream().map(this::convertToAdminHospitalManagementResponse).toList();
	}

	@Transactional(readOnly = true)
	public AdminHospitalManagementResponse getHospitalManagementDetails(Long hospitalId) {

		getLoggedInAdmin();

		Hospital hospital = hospitalRepository.findById(hospitalId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hospital not found."));

		return convertToAdminHospitalManagementResponse(hospital);
	}

	private AdminHospitalManagementResponse convertToAdminHospitalManagementResponse(Hospital hospital) {

		AdminHospitalManagementResponse response = new AdminHospitalManagementResponse();

		response.setHospitalId(hospital.getHospitalId());
		response.setHospitalName(hospital.getHospitalName());
		response.setRegistrationNumber(hospital.getRegistrationNumber());
		response.setRegistrationAuthority(hospital.getRegistrationAuthority());
		response.setHospitalType(hospital.getHospitalType());

		response.setFullName(hospital.getUser().getFullName());
		response.setEmail(hospital.getUser().getEmail());
		response.setPhoneNumber(hospital.getUser().getPhoneNumber());
		response.setOfficialEmail(hospital.getOfficialEmail());

		response.setAddress(hospital.getAddress());
		response.setCity(hospital.getCity());
		response.setState(hospital.getState());
		response.setPincode(hospital.getPincode());

		if (hospital.getLocality() != null) {

			response.setLocality(hospital.getLocality().getLocalityName());

			if (hospital.getLocality().getCity() != null) {

				response.setCity(hospital.getLocality().getCity().getCityName());

				if (hospital.getLocality().getCity().getState() != null) {
					response.setState(hospital.getLocality().getCity().getState().getStateName());
				}
			}
		}

		response.setVerificationDocument(hospital.getVerificationDocument());
		response.setVerificationStatus(hospital.getVerificationStatus());
		response.setVerifiedBy(hospital.getVerifiedBy());
		response.setVerifiedAt(hospital.getVerifiedAt());
		response.setRejectionReason(hospital.getRejectionReason());

		return response;
	}

	// ---------------- DONATION MONITORING ----------------

	@Transactional(readOnly = true)
	public List<AdminDonationResponse> getAllDonations() {

		getLoggedInAdmin();

		List<Donation> donations = donationRepository.findAllDonationsWithDetails();

		return donations.stream().map(this::convertToAdminDonationResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<AdminDonationResponse> searchAndFilterDonations(String search, String verificationStatus,
			String donationSource) {

		getLoggedInAdmin();

		search = normalizeFilter(search);
		verificationStatus = normalizeFilter(verificationStatus);
		donationSource = normalizeFilter(donationSource);

		if (verificationStatus != null) {

			verificationStatus = verificationStatus.toUpperCase();

			if (!List.of("PENDING", "VERIFIED").contains(verificationStatus)) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid verification status.");
			}
		}

		if (donationSource != null) {

			donationSource = donationSource.toUpperCase();

			if (!List.of("BLOODBRIDGE", "EXTERNAL").contains(donationSource)) {
				throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid donation source.");
			}
		}

		List<Donation> donations = donationRepository.searchAndFilterDonations(search, verificationStatus,
				donationSource);

		return donations.stream().map(this::convertToAdminDonationResponse).toList();
	}

	private AdminDonationResponse convertToAdminDonationResponse(Donation donation) {

		AdminDonationResponse response = new AdminDonationResponse();

		response.setDonationId(donation.getDonationId());

		if (donation.getDonor() != null) {

			response.setDonorId(donation.getDonor().getDonorId());

			if (donation.getDonor().getUser() != null) {
				response.setDonorName(donation.getDonor().getUser().getFullName());
				response.setDonorEmail(donation.getDonor().getUser().getEmail());
			}
		}

		if (donation.getHospital() != null) {
			response.setHospitalId(donation.getHospital().getHospitalId());
		}

		response.setHospitalName(donation.getHospitalName());

		if (donation.getBloodRequest() != null) {
			response.setBloodRequestId(donation.getBloodRequest().getRequestId());
		}

		response.setDonationDate(donation.getDonationDate());
		response.setDonationSource(donation.getDonationSource());
		response.setVerificationStatus(donation.getVerificationStatus());
		response.setVerifiedBy(donation.getVerifiedBy());
		response.setCreatedAt(donation.getCreatedAt());

		return response;
	}

	@Transactional(readOnly = true)
	public List<AdminActivityResponse> getAdminActivityLogs() {

		getLoggedInAdmin();

		return auditLogRepository.findAllByOrderByCreatedAtDesc().stream()
				.map(log -> new AdminActivityResponse(log.getLogId(),
						log.getUser() != null ? log.getUser().getFullName() : "Unknown",
						log.getUser() != null ? log.getUser().getEmail() : "Unknown", log.getAction(),
						log.getEntityType(), log.getEntityId(), log.getCreatedAt()))
				.toList();
	}

	// ---------------- ADMIN PROFILE MANAGEMENT ----------------

	@Transactional(readOnly = true)
	public AdminProfileResponse getAdminProfile() {

		User admin = getLoggedInAdmin();

		return convertToAdminProfileResponse(admin);
	}

	@Transactional
	public AdminProfileResponse updateAdminProfile(String fullName, String phoneNumber) {

		User admin = getLoggedInAdmin();

		if (fullName == null || fullName.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name is required.");
		}

		if (fullName.trim().length() > 100) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Full name cannot exceed 100 characters.");
		}

		if (phoneNumber != null && phoneNumber.length() > 15) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Phone number cannot exceed 15 characters.");
		}

		admin.setFullName(fullName.trim());
		admin.setPhoneNumber(phoneNumber == null || phoneNumber.isBlank() ? null : phoneNumber.trim());

		User savedAdmin = userRepository.save(admin);

		logAdminActivity(savedAdmin, "Updated administrator profile", "ADMIN", savedAdmin.getUserId());

		return convertToAdminProfileResponse(savedAdmin);
	}

	@Transactional
	public Map<String, String> changeAdminPassword(String currentPassword, String newPassword, String confirmPassword) {

		User admin = getLoggedInAdmin();

		if (currentPassword == null || currentPassword.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is required.");
		}

		if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
		}

		if (newPassword == null || newPassword.isBlank()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password is required.");
		}

		if (!newPassword.equals(confirmPassword)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password and confirmation do not match.");
		}

		if (!newPassword.matches("^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s])\\S+$")) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Password must contain uppercase, lowercase, a number and a special character, with no spaces.");
		}

		if (passwordEncoder.matches(newPassword, admin.getPassword())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"New password must be different from the current password.");
		}

		admin.setPassword(passwordEncoder.encode(newPassword));

		userRepository.save(admin);

		logAdminActivity(admin, "Changed administrator password", "ADMIN", admin.getUserId());

		Map<String, String> response = new LinkedHashMap<>();
		response.put("message", "Password changed successfully.");

		return response;
	}

	private AdminProfileResponse convertToAdminProfileResponse(User admin) {

		return new AdminProfileResponse(admin.getUserId(), admin.getFullName(), admin.getEmail(),
				admin.getPhoneNumber(), admin.getRole(), admin.getAccountStatus());
	}

	// ---------------- HELPER METHODS ----------------

	private void logAdminActivity(User admin, String action, String entityType, Long entityId) {

		AuditLog auditLog = new AuditLog();

		auditLog.setUser(admin);
		auditLog.setAction(action);
		auditLog.setEntityType(entityType);
		auditLog.setEntityId(entityId);

		auditLogRepository.save(auditLog);
	}

	private Appeal getPendingAppealForUpdate(Long appealId) {

		Appeal appeal = appealRepository.findByAppealIdForUpdate(appealId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appeal not found."));

		if (!"PENDING".equals(appeal.getAppealStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This appeal has already been reviewed.");
		}

		return appeal;
	}

	private void sendAppealNotification(Donor donor, String title, String message, String notificationType) {

		Notification notification = new Notification();

		notification.setUser(donor.getUser());
		notification.setTitle(title);
		notification.setMessage(message);
		notification.setNotificationType(notificationType);
		notification.setIsRead(false);

		notificationRepository.save(notification);
	}

	private Map<String, Object> createAppealReviewResponse(Appeal appeal, String message) {

		Map<String, Object> response = new LinkedHashMap<>();

		response.put("appealId", appeal.getAppealId());
		response.put("appealStatus", appeal.getAppealStatus());
		response.put("reviewedAt", appeal.getReviewedAt());
		response.put("message", message);

		return response;
	}

	private Hospital getPendingHospital(Long hospitalId) {

		Hospital hospital = hospitalRepository.findById(hospitalId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hospital not found."));

		if (!"PENDING".equals(hospital.getVerificationStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "This hospital is not awaiting verification.");
		}

		return hospital;
	}

	private User getLoggedInAdmin() {

		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		String email = authentication.getName();

		User admin = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Admin account not found."));

		if (!"ADMIN".equals(admin.getRole())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only administrators can perform this action.");
		}

		return admin;
	}

	private AdminHospitalResponse convertToResponse(Hospital hospital) {

		AdminHospitalResponse response = new AdminHospitalResponse();

		response.setHospitalId(hospital.getHospitalId());
		response.setHospitalName(hospital.getHospitalName());
		response.setRegistrationNumber(hospital.getRegistrationNumber());
		response.setRegistrationAuthority(hospital.getRegistrationAuthority());
		response.setHospitalType(hospital.getHospitalType());
		response.setOfficialEmail(hospital.getOfficialEmail());
		response.setAddress(hospital.getAddress());
		response.setCity(hospital.getCity());
		response.setState(hospital.getState());
		response.setPincode(hospital.getPincode());
		response.setVerificationStatus(hospital.getVerificationStatus());
		response.setRejectionReason(hospital.getRejectionReason());

		return response;
	}

	private AdminDonorResponse convertToAdminDonorResponse(Donor donor) {

		AdminDonorResponse response = new AdminDonorResponse();

		User user = donor.getUser();

		response.setDonorId(donor.getDonorId());
		response.setFullName(user.getFullName());
		response.setEmail(user.getEmail());
		response.setPhoneNumber(user.getPhoneNumber());
		response.setDateOfBirth(donor.getDateOfBirth());
		response.setBloodGroup(donor.getBloodGroup());
		response.setWeightKg(donor.getWeightKg());
		response.setHeightCm(donor.getHeightCm());

		if (donor.getLocality() != null) {

			response.setLocality(donor.getLocality().getLocalityName());

			if (donor.getLocality().getCity() != null) {

				response.setCity(donor.getLocality().getCity().getCityName());

				if (donor.getLocality().getCity().getState() != null) {
					response.setState(donor.getLocality().getCity().getState().getStateName());
				}
			}
		}

		response.setPincode(donor.getPincode());
		response.setAvailabilityStatus(donor.getAvailabilityStatus());
		response.setReliabilityScore(donor.getReliabilityScore());
		response.setAccountStatus(user.getAccountStatus());
		response.setLastDonationDate(donor.getLastDonationDate());

		return response;
		
		
	}
	
	
}