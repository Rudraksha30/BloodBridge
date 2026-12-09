package com.bloodbridge.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Donation;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DonationRepository extends JpaRepository<Donation, Long> {

	boolean existsByBloodRequest_RequestIdAndDonor_DonorId(Long requestId, Long donorId);

	List<Donation> findByDonor_DonorIdOrderByDonationDateDesc(Long donorId);

	List<Donation> findByHospital_HospitalIdOrderByDonationDateDesc(Long hospitalId);

	// Find only verified BloodBridge donations.
	List<Donation> findByDonor_DonorIdAndDonationSourceAndVerificationStatusOrderByDonationDateDesc(Long donorId,
			String donationSource, String verificationStatus);

	// Count verified BloodBridge donations.
	long countByDonor_DonorIdAndDonationSourceAndVerificationStatus(Long donorId, String donationSource,
			String verificationStatus);

	long countByVerificationStatus(String verificationStatus);

	// Fetch all donations with donor, hospital and request details
	@Query("""
			    SELECT d FROM Donation d
			    JOIN FETCH d.donor donor
			    JOIN FETCH donor.user donorUser
			    LEFT JOIN FETCH d.hospital hospital
			    LEFT JOIN FETCH hospital.user hospitalUser
			    LEFT JOIN FETCH d.bloodRequest request
			    ORDER BY d.donationDate DESC
			""")
	List<Donation> findAllDonationsWithDetails();

	// Search and filter donation records
	@Query("""
			    SELECT d FROM Donation d
			    JOIN FETCH d.donor donor
			    JOIN FETCH donor.user donorUser
			    LEFT JOIN FETCH d.hospital hospital
			    LEFT JOIN FETCH hospital.user hospitalUser
			    LEFT JOIN FETCH d.bloodRequest request
			    WHERE
			        (:search IS NULL OR
			            LOWER(donorUser.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
			            OR LOWER(donorUser.email) LIKE LOWER(CONCAT('%', :search, '%'))
			            OR LOWER(d.hospitalName) LIKE LOWER(CONCAT('%', :search, '%'))
			        )
			    AND
			        (:verificationStatus IS NULL OR
			            d.verificationStatus = :verificationStatus
			        )
			    AND
			        (:donationSource IS NULL OR
			            d.donationSource = :donationSource
			        )
			    ORDER BY d.donationDate DESC
			""")
	List<Donation> searchAndFilterDonations(@Param("search") String search,
			@Param("verificationStatus") String verificationStatus, @Param("donationSource") String donationSource);

}