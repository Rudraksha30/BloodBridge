package com.bloodbridge.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.PotentialDonorResponse;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.repository.BloodRequestRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.HospitalRepository;

@Service
public class DonorMatchingService {

    private final DonorRepository donorRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final HospitalRepository hospitalRepository;

    public DonorMatchingService(
            DonorRepository donorRepository,
            BloodRequestRepository bloodRequestRepository,
            HospitalRepository hospitalRepository) {

        this.donorRepository = donorRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.hospitalRepository = hospitalRepository;
    }

    private static final Map<String, List<String>> BLOOD_GROUP_MATCHES = Map.of(
        "A+", List.of("A+", "A-", "O+", "O-"),
        "A-", List.of("A-", "O-"),
        "B+", List.of("B+", "B-", "O+", "O-"),
        "B-", List.of("B-", "O-"),
        "AB+", List.of("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),
        "AB-", List.of("A-", "B-", "AB-", "O-"),
        "O+", List.of("O+", "O-"),
        "O-", List.of("O-")
    );

    @Transactional(readOnly = true)
    public List<PotentialDonorResponse> findPotentialDonors(
            String email, Long requestId) {

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Hospital profile not found."
                ));

        if (!"VERIFIED".equals(hospital.getVerificationStatus())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your hospital must be verified to view potential donors."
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

        if (!"OPEN".equals(bloodRequest.getRequestStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request is not open."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        if (bloodRequest.getRequiredBy() == null
                || !bloodRequest.getRequiredBy().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request has passed its required-by time."
            );
        }

        if (bloodRequest.getExpiresAt() != null
                && !bloodRequest.getExpiresAt().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request has expired."
            );
        }

        List<String> compatibleGroups =
                BLOOD_GROUP_MATCHES.get(bloodRequest.getBloodGroup());

        if (compatibleGroups == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid blood group in the blood request."
            );
        }

        List<Donor> donors = donorRepository.findPotentialMatchingDonors(
            compatibleGroups,
            "AVAILABLE",
            "ACTIVE",
            "DONOR",
            LocalDate.now()
        );

        return donors.stream()
                .map(this::convertToResponse)
                .toList();
    }

    private PotentialDonorResponse convertToResponse(Donor donor) {

        PotentialDonorResponse response = new PotentialDonorResponse();

        response.setDonorId(donor.getDonorId());
        response.setBloodGroup(donor.getBloodGroup());

        if (donor.getLocality() != null) {
            response.setLocalityName(
                donor.getLocality().getLocalityName()
            );

            if (donor.getLocality().getCity() != null) {
                response.setCityName(
                    donor.getLocality().getCity().getCityName()
                );

                if (donor.getLocality().getCity().getState() != null) {
                    response.setStateName(
                        donor.getLocality().getCity()
                             .getState().getStateName()
                    );
                }
            }
        }

        return response;
    }
}
