
package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.bloodbridge.entity.DonorResponse;

public interface DonorResponseRepository extends JpaRepository<DonorResponse, Long> {

	boolean existsByBloodRequest_RequestIdAndDonor_DonorId(Long requestId, Long donorId);

	Optional<DonorResponse> findByBloodRequest_RequestIdAndDonor_DonorId(Long requestId, Long donorId);

	List<DonorResponse> findByDonor_DonorIdOrderByCreatedAtDesc(Long donorId);

	List<DonorResponse> findByBloodRequest_RequestIdOrderByCreatedAtDesc(Long requestId);

	List<DonorResponse> findByNoShowStatusAndNoShowReportedAtBefore(String noShowStatus, LocalDateTime deadline);

	// Retrieve a response with a database lock
	// to prevent simultaneous no-show processing.
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT dr FROM DonorResponse dr WHERE dr.responseId = :responseId")
	Optional<DonorResponse> findByResponseIdForUpdate(@Param("responseId") Long responseId);
}