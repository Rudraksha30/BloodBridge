package com.bloodbridge.service;

import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.entity.Certificate;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.repository.CertificateRepository;
import com.bloodbridge.repository.DonorRepository;

@Service
public class CertificateDownloadService {

	private final CertificateRepository certificateRepository;
	private final DonorRepository donorRepository;
	private final CertificatePdfService certificatePdfService;

	public CertificateDownloadService(CertificateRepository certificateRepository, DonorRepository donorRepository,
			CertificatePdfService certificatePdfService) {

		this.certificateRepository = certificateRepository;
		this.donorRepository = donorRepository;
		this.certificatePdfService = certificatePdfService;
	}

	@Transactional(readOnly = true)
	public Certificate getCertificateForDownload(String email, Long certificateId) {

		Donor donor = donorRepository.findByUser_Email(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor profile not found."));

		Certificate certificate = certificateRepository.findById(certificateId)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificate not found."));

		// Ensure the logged-in donor owns this certificate.
		if (!certificate.getDonor().getDonorId().equals(donor.getDonorId())) {
			throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot download another donor's certificate.");
		}

		if (certificate.getFilePath() == null || certificate.getFilePath().isBlank()) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificate PDF is not available.");
		}

		Path file = certificatePdfService.getCertificatePath(certificate.getFilePath());

		if (!Files.exists(file) || !Files.isRegularFile(file)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Certificate PDF file was not found.");
		}

		return certificate;
	}
}
