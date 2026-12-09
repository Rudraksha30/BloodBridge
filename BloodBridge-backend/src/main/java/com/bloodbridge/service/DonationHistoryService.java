package com.bloodbridge.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.DonationHistoryResponse;
import com.bloodbridge.entity.Certificate;
import com.bloodbridge.entity.Donation;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.repository.CertificateRepository;
import com.bloodbridge.repository.DonationRepository;
import com.bloodbridge.repository.DonorRepository;

@Service
public class DonationHistoryService {

	private final DonorRepository donorRepository;
	private final DonationRepository donationRepository;
	private final CertificateRepository certificateRepository;

	public DonationHistoryService(DonorRepository donorRepository, DonationRepository donationRepository,
			CertificateRepository certificateRepository) {

		this.donorRepository = donorRepository;
		this.donationRepository = donationRepository;
		this.certificateRepository = certificateRepository;
	}

	@Transactional(readOnly = true)
	public List<DonationHistoryResponse> getDonationHistory(String email) {

		// Find the logged-in donor.
		Donor donor = donorRepository.findByUser_Email(email)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Donor profile not found."));

		// Retrieve only verified BloodBridge donations.
		List<Donation> donations = donationRepository
				.findByDonor_DonorIdAndDonationSourceAndVerificationStatusOrderByDonationDateDesc(donor.getDonorId(),
						"BLOODBRIDGE", "VERIFIED");

		return donations.stream().map(this::convertToResponse).toList();
	}

	private DonationHistoryResponse convertToResponse(Donation donation) {

		DonationHistoryResponse response = new DonationHistoryResponse();

		response.setDonationId(donation.getDonationId());
		response.setRequestId(donation.getBloodRequest().getRequestId());
		response.setHospitalName(donation.getHospitalName());
		response.setBloodGroup(donation.getBloodRequest().getBloodGroup());
		response.setDonationDate(donation.getDonationDate());
		response.setVerificationStatus(donation.getVerificationStatus());

		// Attach certificate details if a certificate exists.
		certificateRepository.findByDonation_DonationId(donation.getDonationId()).ifPresent(certificate -> {
			response.setCertificateId(certificate.getCertificateId());
			response.setCertificateNumber(certificate.getCertificateNumber());
			response.setCertificateIssuedAt(certificate.getIssuedAt());
		});

		return response;
	}
}