package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloodbridge.entity.Certificate;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {

	boolean existsByDonation_DonationId(Long donationId);

	List<Certificate> findByDonor_DonorIdOrderByIssuedAtDesc(Long donorId);

	Optional<Certificate> findByDonation_DonationId(Long donationId);
}