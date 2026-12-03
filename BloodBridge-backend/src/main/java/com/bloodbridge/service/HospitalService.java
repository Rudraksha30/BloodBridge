package com.bloodbridge.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.HospitalProfileResponse;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.repository.HospitalRepository;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository) {
        this.hospitalRepository = hospitalRepository;
    }

    @Transactional(readOnly = true)
    public HospitalProfileResponse getHospitalProfile(String email) {

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Hospital profile not found."
                ));

        HospitalProfileResponse response = new HospitalProfileResponse();

        response.setHospitalId(hospital.getHospitalId());
        response.setHospitalName(hospital.getHospitalName());
        response.setRegistrationNumber(hospital.getRegistrationNumber());
        response.setRegistrationAuthority(hospital.getRegistrationAuthority());
        response.setHospitalType(hospital.getHospitalType());
        response.setOfficialEmail(hospital.getOfficialEmail());
        response.setAddress(hospital.getAddress());

        response.setLocalityName(
                hospital.getLocality() != null
                        ? hospital.getLocality().getLocalityName()
                        : null
        );

        response.setCityName(hospital.getCity());
        response.setStateName(hospital.getState());
        response.setPincode(hospital.getPincode());
        response.setVerificationStatus(hospital.getVerificationStatus());

        return response;
    }
}
