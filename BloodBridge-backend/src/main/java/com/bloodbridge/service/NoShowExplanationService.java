package com.bloodbridge.service;

import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.NoShowExplanationRequest;
import com.bloodbridge.entity.Appeal;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.repository.AppealRepository;
import com.bloodbridge.repository.DonorResponseRepository;

@Service
public class NoShowExplanationService {

    private final DonorResponseRepository donorResponseRepository;
    private final AppealRepository appealRepository;

    public NoShowExplanationService(
            DonorResponseRepository donorResponseRepository,
            AppealRepository appealRepository) {

        this.donorResponseRepository = donorResponseRepository;
        this.appealRepository = appealRepository;
    }

    @Transactional
    public String submitExplanation(
            String email,
            Long responseId,
            NoShowExplanationRequest request) {

        DonorResponse donorResponse =
                donorResponseRepository.findByResponseIdForUpdate(responseId)
                        .orElseThrow(() -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Invitation not found."));

        // Verify that this invitation belongs to the logged-in donor.
        if (!donorResponse.getDonor().getUser().getEmail()
                .equalsIgnoreCase(email)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot submit an explanation for another donor's invitation.");
        }

        if (!"REPORTED".equals(donorResponse.getNoShowStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This invitation does not have a pending no-show report.");
        }

        LocalDateTime reportedAt = donorResponse.getNoShowReportedAt();

        if (reportedAt == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "No-show report timestamp is missing.");
        }

        LocalDateTime deadline = reportedAt.plusHours(24);

        if (LocalDateTime.now().isAfter(deadline)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The 24-hour explanation submission period has expired.");
        }

        if (appealRepository.existsByDonorResponse_ResponseId(responseId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An explanation has already been submitted for this invitation.");
        }

        String explanation = request.getExplanation().trim();

        if (explanation.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Explanation cannot be empty.");
        }

        Appeal appeal = new Appeal();
        appeal.setDonor(donorResponse.getDonor());
        appeal.setDonorResponse(donorResponse);
        appeal.setExplanation(explanation);
        appeal.setAppealStatus("PENDING");

        appealRepository.save(appeal);

        donorResponse.setNoShowStatus("EXPLANATION_SUBMITTED");

        return "Your explanation has been submitted successfully. It is pending admin review.";
    }
}
