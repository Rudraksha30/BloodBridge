package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.CertificateRepository;

@Service
public class CertificateService {

    private final CertificateRepository certificateRepository;

    public CertificateService(CertificateRepository certificateRepository) {
        this.certificateRepository = certificateRepository;
    }

}
