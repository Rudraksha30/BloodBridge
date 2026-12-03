package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.HospitalRepository;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository) {
        this.hospitalRepository = hospitalRepository;
    }

}
