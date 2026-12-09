package com.bloodbridge.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Notification;
import com.bloodbridge.entity.ScoreHistory;
import com.bloodbridge.repository.BloodRequestRepository;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.NotificationRepository;
import com.bloodbridge.repository.ScoreHistoryRepository;

@Service
public class NoShowService {

	private final HospitalRepository hospitalRepository;
	private final BloodRequestRepository bloodRequestRepository;
	private final DonorResponseRepository donorResponseRepository;
	private final NotificationRepository notificationRepository;
	private final ScoreHistoryRepository scoreHistoryRepository;

	public NoShowService(HospitalRepository hospitalRepository, BloodRequestRepository bloodRequestRepository,
			DonorResponseRepository donorResponseRepository, NotificationRepository notificationRepository,
			ScoreHistoryRepository scoreHistoryRepository) {

		this.hospitalRepository = hospitalRepository;
		this.bloodRequestRepository = bloodRequestRepository;
		this.donorResponseRepository = donorResponseRepository;
		this.notificationRepository = notificationRepository;
		this.scoreHistoryRepository = scoreHistoryRepository;
	}

	@Transactional
	public String reportNoShow(String email, Long requestId, Long responseId) {

		Hospital hospital = hospitalRepository.findByUser_Email(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hospital not found."));

		if (!"VERIFIED".equals(hospital.getVerificationStatus())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only verified hospitals can report a no-show.");
		}

		BloodRequest bloodRequest = bloodRequestRepository
				.findByRequestIdAndHospital_HospitalId(requestId, hospital.getHospitalId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
						"Blood request not found for this hospital."));

		DonorResponse donorResponse = donorResponseRepository.findByResponseIdForUpdate(responseId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor response not found."));

		if (!donorResponse.getBloodRequest().getRequestId().equals(bloodRequest.getRequestId())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"This donor response does not belong to this request.");
		}

		if (!"ACCEPTED".equals(donorResponse.getResponseStatus())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Only accepted invitations can be reported as no-show.");
		}

		if (donorResponse.getArrivalTime() != null) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This donor has already been marked as arrived.");
		}

		if (!"NONE".equals(donorResponse.getNoShowStatus())) {
			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"A no-show has already been reported for this invitation.");
		}

		LocalDateTime now = LocalDateTime.now();

		if (bloodRequest.getRequiredBy().isAfter(now)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"You can report a no-show only after the required time has passed.");
		}

		Donor donor = donorResponse.getDonor();

		int currentScore = donor.getReliabilityScore() == null ? 100 : donor.getReliabilityScore();

		donorResponse.setNoShowReportedAt(now);

		if (currentScore >= 80) {

			donorResponse.setNoShowStatus("REPORTED");

			Notification notification = new Notification();
			notification.setUser(donor.getUser());
			notification.setTitle("No-show report received");
			notification.setMessage("A hospital has reported that you did not attend an accepted donation invitation. "
					+ "You have 24 hours from this notification to submit an explanation.");
			notification.setNotificationType("NO_SHOW_REPORTED");

			notificationRepository.save(notification);

			return "No-show reported successfully. The donor has 24 hours to submit an explanation.";
		}

		// Reliability score below 80: immediate deduction.

		int newScore = Math.max(0, currentScore - 10);

		donor.setReliabilityScore(newScore);
		donorResponse.setNoShowStatus("DEDUCTED");

		ScoreHistory history = new ScoreHistory();
		history.setDonor(donor);
		history.setChangeAmount(newScore - currentScore);
		history.setReason("DONOR_NO_SHOW");
		history.setPreviousScore(currentScore);
		history.setNewScore(newScore);

		scoreHistoryRepository.save(history);

		Notification notification = new Notification();
		notification.setUser(donor.getUser());
		notification.setTitle("Reliability score decreased");
		notification.setMessage("Your reliability score has decreased by " + (currentScore - newScore)
				+ " points because of a reported no-show. Your new score is " + newScore + ".");
		notification.setNotificationType("RELIABILITY_SCORE_DECREASED");

		notificationRepository.save(notification);

		return "No-show reported successfully. The donor's reliability score has been updated.";
	}
}