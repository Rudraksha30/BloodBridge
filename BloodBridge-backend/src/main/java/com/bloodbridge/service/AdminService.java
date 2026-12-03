package com.bloodbridge.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.AdminHospitalResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.User;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.UserRepository;

@Service
public class AdminService {

    private final HospitalRepository hospitalRepository;
    private final UserRepository userRepository;

    public AdminService(
            HospitalRepository hospitalRepository,
            UserRepository userRepository) {

        this.hospitalRepository = hospitalRepository;
        this.userRepository = userRepository;
    }

    public List<AdminHospitalResponse> getPendingHospitals() {

        return hospitalRepository
                .findByVerificationStatusOrderByHospitalIdAsc("PENDING")
                .stream()
                .map(this::convertToResponse)
                .toList();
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

        return convertToResponse(savedHospital);
    }

    @Transactional
    public AdminHospitalResponse rejectHospital(
            Long hospitalId,
            String rejectionReason) {

        if (rejectionReason == null || rejectionReason.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rejection reason is required."
            );
        }

        Hospital hospital = getPendingHospital(hospitalId);
        User admin = getLoggedInAdmin();

        hospital.setVerificationStatus("REJECTED");
        hospital.setVerifiedBy(admin.getUserId());
        hospital.setVerifiedAt(LocalDateTime.now());
        hospital.setRejectionReason(rejectionReason.trim());

        Hospital savedHospital = hospitalRepository.save(hospital);

        return convertToResponse(savedHospital);
    }

    private Hospital getPendingHospital(Long hospitalId) {

        Hospital hospital = hospitalRepository.findById(hospitalId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Hospital not found."
                ));

        if (!"PENDING".equals(hospital.getVerificationStatus())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This hospital is not awaiting verification."
            );
        }

        return hospital;
    }

    private User getLoggedInAdmin() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        User admin = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Admin account not found."
                ));

        if (!"ADMIN".equals(admin.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only administrators can verify hospitals."
            );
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
}
