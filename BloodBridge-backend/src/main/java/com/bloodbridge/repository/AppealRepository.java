package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.bloodbridge.entity.Appeal;

public interface AppealRepository extends JpaRepository<Appeal, Long> {

	// Check whether an appeal already exists for a response.
	boolean existsByDonorResponse_ResponseId(Long responseId);

	// Find an appeal using its donor response.
	Optional<Appeal> findByDonorResponse_ResponseId(Long responseId);

	// Retrieve appeals by status for admin review.
	List<Appeal> findByAppealStatusOrderByCreatedAtAsc(String appealStatus);

	// Lock an appeal while the admin reviews it.
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("SELECT a FROM Appeal a WHERE a.appealId = :appealId")
	Optional<Appeal> findByAppealIdForUpdate(@Param("appealId") Long appealId);
}
