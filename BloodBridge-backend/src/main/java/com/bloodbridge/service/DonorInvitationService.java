
package com.bloodbridge.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.DonorInvitationResponse;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Notification;
import com.bloodbridge.repository.BloodRequestRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.NotificationRepository;

@Service
public class DonorInvitationService {

	private final DonorRepository donorRepository;
	private final HospitalRepository hospitalRepository;
	private final BloodRequestRepository bloodRequestRepository;
	private final DonorResponseRepository donorResponseRepository;
	private final DonorMatchingService donorMatchingService;
	private final NotificationRepository notificationRepository;

	public DonorInvitationService(DonorRepository donorRepository, HospitalRepository hospitalRepository,
			BloodRequestRepository bloodRequestRepository, DonorResponseRepository donorResponseRepository,
			DonorMatchingService donorMatchingService, NotificationRepository notificationRepository) {

		this.donorRepository = donorRepository;
		this.hospitalRepository = hospitalRepository;
		this.bloodRequestRepository = bloodRequestRepository;
		this.donorResponseRepository = donorResponseRepository;
		this.donorMatchingService = donorMatchingService;
		this.notificationRepository = notificationRepository;
	}

	@Transactional
	public DonorInvitationResponse inviteDonor(String email, Long requestId, Long donorId) {

		Hospital hospital = hospitalRepository.findByUser_Email(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Hospital profile not found."));

		if (!"VERIFIED".equals(hospital.getVerificationStatus())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Your hospital must be verified to invite donors.");
		}

		BloodRequest bloodRequest = bloodRequestRepository
				.findByRequestIdAndHospital_HospitalId(requestId, hospital.getHospitalId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Blood request not found."));

		boolean donorIsEligible = donorMatchingService.findPotentialDonors(email, requestId, 10.0).stream()
				.anyMatch(donor -> donor.getDonorId().equals(donorId));

		if (!donorIsEligible) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"This donor is not currently eligible for this request.");
		}

		if (donorResponseRepository.existsByBloodRequest_RequestIdAndDonor_DonorId(requestId, donorId)) {

			throw new ResponseStatusException(HttpStatus.CONFLICT,
					"This donor has already been invited for this request.");
		}

		Donor donor = donorRepository.findById(donorId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor not found."));

		DonorResponse donorResponse = new DonorResponse();

		donorResponse.setBloodRequest(bloodRequest);
		donorResponse.setDonor(donor);
		donorResponse.setResponseStatus("PENDING");

		DonorResponse savedResponse = donorResponseRepository.save(donorResponse);

		// Create notification for the invited donor
		Notification notification = new Notification();

		notification.setUser(donor.getUser());
		notification.setTitle("New Blood Donation Invitation");

		notification.setMessage(hospital.getHospitalName() + " has invited you to donate "
				+ bloodRequest.getBloodGroup() + " blood. Required units: " + bloodRequest.getUnitsRequired()
				+ ". Please check your invitations and respond.");

		notification.setNotificationType("DONOR_INVITATION");
		notification.setIsRead(false);

		notificationRepository.save(notification);

		return convertToResponse(savedResponse);
	}

	private DonorInvitationResponse convertToResponse(DonorResponse donorResponse) {

		BloodRequest request = donorResponse.getBloodRequest();
		Hospital hospital = request.getHospital();

		DonorInvitationResponse response = new DonorInvitationResponse();

		response.setResponseId(donorResponse.getResponseId());
		response.setRequestId(request.getRequestId());
		response.setHospitalName(hospital.getHospitalName());
		response.setHospitalAddress(hospital.getAddress());
		response.setBloodGroup(request.getBloodGroup());
		response.setUnitsRequired(request.getUnitsRequired());
		response.setPriority(request.getPriority());
		response.setRequiredBy(request.getRequiredBy());
		response.setResponseStatus(donorResponse.getResponseStatus());
		response.setCreatedAt(donorResponse.getCreatedAt());

		return response;
	}
}
