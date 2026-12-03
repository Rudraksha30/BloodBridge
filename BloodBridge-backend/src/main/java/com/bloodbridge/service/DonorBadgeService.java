package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.DonorBadgeRepository;

@Service
public class DonorBadgeService {

    private final DonorBadgeRepository donorBadgeRepository;

    public DonorBadgeService(DonorBadgeRepository donorBadgeRepository) {
        this.donorBadgeRepository = donorBadgeRepository;
    }

}
