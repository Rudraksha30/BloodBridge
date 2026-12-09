package com.bloodbridge.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.HospitalDonorResponseDetails;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.repository.DonorResponseRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.BloodRequestRepository;

@Service
public class HospitalResponseTrackingService {

    private final HospitalRepository hospitalRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final DonorResponseRepository donorResponseRepository;

    public HospitalResponseTrackingService(
            HospitalRepository hospitalRepository,
            BloodRequestRepository bloodRequestRepository,
            DonorResponseRepository donorResponseRepository) {

        this.hospitalRepository = hospitalRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.donorResponseRepository = donorResponseRepository;
    }

    @Transactional(readOnly = true)
    public List<HospitalDonorResponseDetails> getRequestResponses(
            String email,
            Long requestId) {

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Hospital profile not found."
                ));

        if (!"VERIFIED".equals(hospital.getVerificationStatus())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your hospital must be verified to view donor responses."
            );
        }

        BloodRequest bloodRequest =
                bloodRequestRepository.findByRequestIdAndHospital_HospitalId(
                    requestId,
                    hospital.getHospitalId()
                ).orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Blood request not found."
                ));

        List<DonorResponse> donorResponses =
                donorResponseRepository
                    .findByBloodRequest_RequestIdOrderByCreatedAtDesc(
                        bloodRequest.getRequestId()
                    );

        return donorResponses.stream()
                .map(this::convertToResponse)
                .toList();
    }

    private HospitalDonorResponseDetails convertToResponse(
            DonorResponse donorResponse) {

        Donor donor = donorResponse.getDonor();

        HospitalDonorResponseDetails response =
                new HospitalDonorResponseDetails();

        response.setResponseId(donorResponse.getResponseId());
        response.setDonorId(donor.getDonorId());
        response.setDonorName(donor.getUser().getFullName());
        response.setDonorBloodGroup(donor.getBloodGroup());
        response.setResponseStatus(
                donorResponse.getResponseStatus());
        response.setInvitedAt(donorResponse.getCreatedAt());
        response.setRespondedAt(donorResponse.getRespondedAt());
        response.setNoShowStatus(donorResponse.getNoShowStatus());
        response.setNoShowReportedAt(donorResponse.getNoShowReportedAt());

        if (donor.getLocality() != null) {
            response.setLocalityName(
                    donor.getLocality().getLocalityName());

            if (donor.getLocality().getCity() != null) {
                response.setCityName(
                        donor.getLocality().getCity().getCityName());
            }
        }

        return response;
    }
}
