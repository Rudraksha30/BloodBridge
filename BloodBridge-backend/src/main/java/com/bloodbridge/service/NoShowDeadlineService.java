package com.bloodbridge.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Notification;
import com.bloodbridge.entity.ScoreHistory;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.NotificationRepository;
import com.bloodbridge.repository.ScoreHistoryRepository;

@Service
public class NoShowDeadlineService {

	private final DonorResponseRepository donorResponseRepository;
	private final DonorRepository donorRepository;
	private final NotificationRepository notificationRepository;
	private final ScoreHistoryRepository scoreHistoryRepository;

	public NoShowDeadlineService(DonorResponseRepository donorResponseRepository, DonorRepository donorRepository,
			NotificationRepository notificationRepository, ScoreHistoryRepository scoreHistoryRepository) {

		this.donorResponseRepository = donorResponseRepository;
		this.donorRepository = donorRepository;
		this.notificationRepository = notificationRepository;
		this.scoreHistoryRepository = scoreHistoryRepository;
	}

	// Check expired no-show reports every 60 seconds.
	@Scheduled(fixedDelay = 60000)
	@Transactional
	public void processExpiredNoShowReports() {

		LocalDateTime deadline = LocalDateTime.now().minusHours(24);

		List<DonorResponse> expiredReports = donorResponseRepository
				.findByNoShowStatusAndNoShowReportedAtBefore("REPORTED", deadline);

		for (DonorResponse expiredReport : expiredReports) {

			DonorResponse donorResponse = donorResponseRepository
					.findByResponseIdForUpdate(expiredReport.getResponseId()).orElse(null);

			if (donorResponse == null) {
				continue;
			}

			// Recheck status after obtaining the database lock.
			if (!"REPORTED".equals(donorResponse.getNoShowStatus())) {
				continue;
			}

			LocalDateTime reportedAt = donorResponse.getNoShowReportedAt();

			if (reportedAt == null || reportedAt.plusHours(24).isAfter(LocalDateTime.now())) {
				continue;
			}

			applyNoShowPenalty(donorResponse);
		}
	}

	private void applyNoShowPenalty(DonorResponse donorResponse) {

		Donor donor = donorResponse.getDonor();

		int previousScore = donor.getReliabilityScore() == null ? 100 : donor.getReliabilityScore();

		int newScore = Math.max(0, previousScore - 10);

		donor.setReliabilityScore(newScore);

		// Mark as deducted so it cannot be processed again.
		donorResponse.setNoShowStatus("DEDUCTED");

		donorRepository.save(donor);
		donorResponseRepository.save(donorResponse);

		ScoreHistory history = new ScoreHistory();

		history.setDonor(donor);
		history.setChangeAmount(newScore - previousScore);
		history.setReason("DONOR_NO_SHOW");
		history.setPreviousScore(previousScore);
		history.setNewScore(newScore);

		scoreHistoryRepository.save(history);

		Notification notification = new Notification();

		notification.setUser(donor.getUser());
		notification.setTitle("Reliability score decreased");
		notification.setMessage("Your reliability score has decreased by " + (previousScore - newScore)
				+ " points because you did not submit an explanation " + "within 24 hours of the no-show report. "
				+ "Your new reliability score is " + newScore + ".");
		notification.setNotificationType("RELIABILITY_SCORE_DECREASED");

		notificationRepository.save(notification);
	}
}
