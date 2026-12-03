package com.bloodbridge.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.BloodRequestCreateRequest;
import com.bloodbridge.dto.BloodRequestResponse;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.repository.BloodRequestRepository;
import com.bloodbridge.repository.HospitalRepository;

@Service
public class BloodRequestService {

    private final BloodRequestRepository bloodRequestRepository;
    private final HospitalRepository hospitalRepository;

    public BloodRequestService(
            BloodRequestRepository bloodRequestRepository,
            HospitalRepository hospitalRepository) {

        this.bloodRequestRepository = bloodRequestRepository;
        this.hospitalRepository = hospitalRepository;
    }

    @Transactional
    public BloodRequestResponse createRequest(
            String email,
            BloodRequestCreateRequest request) {

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Hospital profile not found."));

        if (!"VERIFIED".equalsIgnoreCase(
                hospital.getVerificationStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Your hospital must be verified before creating blood requests.");
        }

        BloodRequest bloodRequest = new BloodRequest();

        bloodRequest.setHospital(hospital);
        bloodRequest.setBloodGroup(request.getBloodGroup());
        bloodRequest.setUnitsRequired(request.getUnitsRequired());
        bloodRequest.setPriority(request.getPriority());
        bloodRequest.setRequiredBy(request.getRequiredBy());
        bloodRequest.setRequestStatus("OPEN");

        BloodRequest savedRequest =
                bloodRequestRepository.save(bloodRequest);

        return convertToResponse(savedRequest);
    }

    @Transactional(readOnly = true)
    public List<BloodRequestResponse> getMyRequests(String email) {

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Hospital profile not found."));

        return bloodRequestRepository
                .findByHospital_HospitalIdOrderByCreatedAtDesc(
                        hospital.getHospitalId())
                .stream()
                .map(this::convertToResponse)
                .toList();
    }

    private BloodRequestResponse convertToResponse(
            BloodRequest request) {

        BloodRequestResponse response = new BloodRequestResponse();

        response.setRequestId(request.getRequestId());
        response.setBloodGroup(request.getBloodGroup());
        response.setUnitsRequired(request.getUnitsRequired());
        response.setPriority(request.getPriority());
        response.setRequiredBy(request.getRequiredBy());
        response.setRequestStatus(request.getRequestStatus());
        response.setCreatedAt(request.getCreatedAt());

        return response;
    }
}
