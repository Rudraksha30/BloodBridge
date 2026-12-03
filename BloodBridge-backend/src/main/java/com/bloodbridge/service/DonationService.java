package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.DonationRepository;

@Service
public class DonationService {

    private final DonationRepository donationRepository;

    public DonationService(DonationRepository donationRepository) {
        this.donationRepository = donationRepository;
    }

}
