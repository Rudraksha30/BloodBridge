package com.bloodbridge.service;

import java.time.LocalDate;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.DonationCompletionResponse;
import com.bloodbridge.entity.Badge;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Certificate;
import com.bloodbridge.entity.Donation;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorBadge;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Notification;
import com.bloodbridge.entity.ScoreHistory;
import com.bloodbridge.repository.BadgeRepository;
import com.bloodbridge.repository.CertificateRepository;
import com.bloodbridge.repository.DonationRepository;
import com.bloodbridge.repository.DonorBadgeRepository;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.NotificationRepository;
import com.bloodbridge.repository.ScoreHistoryRepository;

@Service
public class DonationService {

	private final DonationRepository donationRepository;
	private final DonorResponseRepository donorResponseRepository;
	private final HospitalRepository hospitalRepository;
	private final ScoreHistoryRepository scoreHistoryRepository;
	private final CertificateRepository certificateRepository;
	private final NotificationRepository notificationRepository;
	private final CertificatePdfService certificatePdfService;
	private final BadgeRepository badgeRepository;
	private final DonorBadgeRepository donorBadgeRepository;

	public DonationService(DonationRepository donationRepository, DonorResponseRepository donorResponseRepository,
			HospitalRepository hospitalRepository, ScoreHistoryRepository scoreHistoryRepository,
			CertificateRepository certificateRepository, NotificationRepository notificationRepository,
			CertificatePdfService certificatePdfService, BadgeRepository badgeRepository,
			DonorBadgeRepository donorBadgeRepository) {

		this.donationRepository = donationRepository;
		this.donorResponseRepository = donorResponseRepository;
		this.hospitalRepository = hospitalRepository;
		this.scoreHistoryRepository = scoreHistoryRepository;
		this.certificateRepository = certificateRepository;
		this.notificationRepository = notificationRepository;
		this.certificatePdfService = certificatePdfService;
		this.badgeRepository = badgeRepository;
		this.donorBadgeRepository = donorBadgeRepository;
	}

	@Transactional
	public DonationCompletionResponse completeDonation(String email, Long responseId) {

		// Find the logged-in hospital.
		Hospital hospital = hospitalRepository.findByUser_Email(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hospital profile not found."));

		// Only verified hospitals can complete donations.
		if (!"VERIFIED".equalsIgnoreCase(hospital.getVerificationStatus())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only verified hospitals can complete donations.");
		}

		// Find the donor invitation.
		DonorResponse donorResponse = donorResponseRepository.findById(responseId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donation invitation not found."));

		BloodRequest bloodRequest = donorResponse.getBloodRequest();

		// Confirm that this request belongs to the logged-in hospital.
		if (!bloodRequest.getHospital().getHospitalId().equals(hospital.getHospitalId())) {

			throw new ResponseStatusException(HttpStatus.FORBIDDEN,
					"You cannot complete donations for another hospital's request.");
		}

		Donor donor = donorResponse.getDonor();

		// Prevent duplicate donation records.
		if (donationRepository.existsByBloodRequest_RequestIdAndDonor_DonorId(bloodRequest.getRequestId(),
				donor.getDonorId())) {

			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"A donation has already been recorded for this donor and request.");
		}

		// Only accepted invitations can be marked as completed.
		if (!"ACCEPTED".equalsIgnoreCase(donorResponse.getResponseStatus())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Only accepted invitations can be marked as completed.");
		}

		LocalDate donationDate = LocalDate.now();

		// Prevent completion when an existing restriction is still active.
		LocalDate existingDeferredUntil = donor.getTemporarilyDeferredUntil();

		if (existingDeferredUntil != null && existingDeferredUntil.isAfter(donationDate)) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"This donor is currently within a temporary donation restriction period.");
		}

		// Create the verified BloodBridge donation.
		Donation donation = new Donation();

		donation.setDonor(donor);
		donation.setHospital(hospital);
		donation.setBloodRequest(bloodRequest);
		donation.setDonationDate(donationDate);
		donation.setDonationSource("BLOODBRIDGE");
		donation.setHospitalName(hospital.getHospitalName());
		donation.setVerificationStatus("VERIFIED");
		donation.setVerifiedBy(hospital.getUser().getUserId());

		Donation savedDonation = donationRepository.save(donation);

		// Create the certificate record.
		Certificate certificate = new Certificate();

		certificate.setDonation(savedDonation);
		certificate.setDonor(donor);

		String certificateNumber = "BB-" + donationDate.getYear() + "-"
				+ UUID.randomUUID().toString().substring(0, 8).toUpperCase();

		certificate.setCertificateNumber(certificateNumber);

		// Save first to populate certificate ID and issuedAt.
		Certificate savedCertificate = certificateRepository.save(certificate);

		// Generate the actual certificate PDF.
		String certificateFileName = certificatePdfService.generateCertificate(savedCertificate.getCertificateNumber(),
				donor.getUser().getFullName(), hospital.getHospitalName(), bloodRequest.getBloodGroup(), donationDate,
				savedCertificate.getIssuedAt());

		// Store the generated PDF filename.
		savedCertificate.setFilePath(certificateFileName);

		certificateRepository.save(savedCertificate);

		// Update donor reliability score.
		int previousScore = donor.getReliabilityScore() == null ? 100 : donor.getReliabilityScore();

		int newScore = Math.min(100, previousScore + 5);
		int pointsAdded = newScore - previousScore;

		donor.setReliabilityScore(newScore);
		donor.setLastDonationDate(donationDate);

		// Apply automatic donation restriction based on registered gender.
		if ("MALE".equalsIgnoreCase(donor.getGender())) {

			donor.setTemporarilyDeferredUntil(donationDate.plusDays(90));

		} else if ("FEMALE".equalsIgnoreCase(donor.getGender())) {

			donor.setTemporarilyDeferredUntil(donationDate.plusDays(120));
		}

		// OTHER donors do not receive an automatic gender-based restriction.
		// Any existing restriction is preserved.

		// Record score history only if the score actually changes.
		if (pointsAdded > 0) {

			ScoreHistory history = new ScoreHistory();

			history.setDonor(donor);
			history.setChangeAmount(pointsAdded);
			history.setPreviousScore(previousScore);
			history.setNewScore(newScore);
			history.setReason("SUCCESSFUL_BLOODBRIDGE_DONATION");

			scoreHistoryRepository.save(history);
		}

		// Mark the invitation as completed.
		donorResponse.setResponseStatus("COMPLETED");

		// Notify donor that the donation was successfully completed.
		Notification donationNotification = new Notification();

		donationNotification.setUser(donor.getUser());
		donationNotification.setTitle("Donation Successfully Completed");

		donationNotification
				.setMessage("Your blood donation at " + hospital.getHospitalName() + " has been successfully recorded. "
						+ "Your donation certificate is now available in your Achievements & Certificates section.");

		donationNotification.setNotificationType("DONATION_COMPLETED");
		donationNotification.setIsRead(false);

		notificationRepository.save(donationNotification);

		// Notify donor about reliability points only when points were added.
		if (pointsAdded > 0) {

			Notification scoreNotification = new Notification();

			scoreNotification.setUser(donor.getUser());
			scoreNotification.setTitle("Reliability Score Increased");

			scoreNotification.setMessage(
					"You earned " + pointsAdded + " reliability points for your successful BloodBridge donation. "
							+ "Your new reliability score is " + newScore + "/100.");

			scoreNotification.setNotificationType("SCORE_INCREASED");
			scoreNotification.setIsRead(false);

			notificationRepository.save(scoreNotification);
		}

		// Award badges based on verified BloodBridge donation count.
		awardBadges(donor);

		// Prepare the completion response.
		DonationCompletionResponse response = new DonationCompletionResponse();

		response.setDonationId(savedDonation.getDonationId());
		response.setDonorId(donor.getDonorId());
		response.setRequestId(bloodRequest.getRequestId());
		response.setDonationDate(donationDate);
		response.setVerificationStatus("VERIFIED");
		response.setPreviousScore(previousScore);
		response.setNewScore(newScore);
		response.setPointsAdded(pointsAdded);
		response.setMessage("Donation successfully completed, certificate generated, and badge progress updated.");

		return response;
	}

	// Automatically award newly reached donation milestone badges.
	private void awardBadges(Donor donor) {

		long totalDonations = donationRepository.countByDonor_DonorIdAndDonationSourceAndVerificationStatus(
				donor.getDonorId(), "BLOODBRIDGE", "VERIFIED");

		int[] milestones = { 1, 5, 10, 25 };

		for (int milestone : milestones) {

			// Skip milestones the donor has not reached.
			if (totalDonations < milestone) {
				continue;
			}

			Badge badge = badgeRepository.findByDonationMilestone(milestone).orElse(null);

			if (badge == null) {
				continue;
			}

			// Prevent awarding the same badge twice.
			boolean alreadyEarned = donorBadgeRepository.existsByDonor_DonorIdAndBadge_BadgeId(donor.getDonorId(),
					badge.getBadgeId());

			if (alreadyEarned) {
				continue;
			}

			// Create donor badge record.
			DonorBadge donorBadge = new DonorBadge();

			donorBadge.setDonor(donor);
			donorBadge.setBadge(badge);

			donorBadgeRepository.save(donorBadge);

			// Notify donor about the newly earned badge.
			Notification badgeNotification = new Notification();

			badgeNotification.setUser(donor.getUser());
			badgeNotification.setTitle("New Badge Earned!");

			badgeNotification.setMessage("Congratulations! You earned the " + badge.getBadgeName()
					+ " badge for completing " + milestone + " verified BloodBridge donations.");

			badgeNotification.setNotificationType("BADGE_EARNED");
			badgeNotification.setIsRead(false);

			notificationRepository.save(badgeNotification);
		}
	}
}
