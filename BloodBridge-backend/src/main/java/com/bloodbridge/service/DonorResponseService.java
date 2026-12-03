package com.bloodbridge.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.DonorInvitationDetailsResponse;
import com.bloodbridge.dto.DonorResponseUpdateRequest;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.DonorResponseRepository;

@Service
public class DonorResponseService {

    private final DonorRepository donorRepository;
    private final DonorResponseRepository donorResponseRepository;

    public DonorResponseService(
            DonorRepository donorRepository,
            DonorResponseRepository donorResponseRepository) {

        this.donorRepository = donorRepository;
        this.donorResponseRepository = donorResponseRepository;
    }

    @Transactional(readOnly = true)
    public List<DonorInvitationDetailsResponse> getMyInvitations(
            String email) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Donor profile not found."
                ));

        return donorResponseRepository
                .findByDonor_DonorIdOrderByCreatedAtDesc(
                    donor.getDonorId()
                )
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    @Transactional
    public DonorInvitationDetailsResponse updateInvitationResponse(
            String email,
            Long responseId,
            DonorResponseUpdateRequest request) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Donor profile not found."
                ));

        DonorResponse donorResponse = donorResponseRepository
                .findById(responseId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Invitation not found."
                ));

        if (!donorResponse.getDonor().getDonorId()
                .equals(donor.getDonorId())) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "You cannot respond to another donor's invitation."
            );
        }

        if (!"PENDING".equals(donorResponse.getResponseStatus())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "You have already responded to this invitation."
            );
        }

        BloodRequest bloodRequest =
                donorResponse.getBloodRequest();

        if (!"OPEN".equals(bloodRequest.getRequestStatus())
                || !bloodRequest.getRequiredBy().isAfter(
                    LocalDateTime.now())) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request is no longer accepting responses."
            );
        }

        donorResponse.setResponseStatus(
                request.getResponseStatus()
        );

        donorResponse.setRespondedAt(LocalDateTime.now());

        DonorResponse updatedResponse =
                donorResponseRepository.save(donorResponse);

        return convertToResponse(updatedResponse);
    }

    private DonorInvitationDetailsResponse convertToResponse(
            DonorResponse donorResponse) {

        BloodRequest request = donorResponse.getBloodRequest();
        Hospital hospital = request.getHospital();

        DonorInvitationDetailsResponse response =
                new DonorInvitationDetailsResponse();

        response.setResponseId(donorResponse.getResponseId());
        response.setRequestId(request.getRequestId());
        response.setHospitalName(hospital.getHospitalName());
        response.setHospitalAddress(hospital.getAddress());
        response.setBloodGroup(request.getBloodGroup());
        response.setUnitsRequired(request.getUnitsRequired());
        response.setPriority(request.getPriority());
        response.setRequiredBy(request.getRequiredBy());
        response.setResponseStatus(
                donorResponse.getResponseStatus());
        response.setCreatedAt(donorResponse.getCreatedAt());
        response.setRespondedAt(donorResponse.getRespondedAt());

        return response;
    }
}
