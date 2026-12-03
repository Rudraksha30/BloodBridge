
package com.bloodbridge.repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.bloodbridge.entity.Donor;

public interface DonorRepository extends JpaRepository<Donor, Long> {

	Optional<Donor> findByUser_Email(String email);

	@Query("""
			    SELECT d
			    FROM Donor d
			    WHERE d.bloodGroup IN :bloodGroups
			    AND d.availabilityStatus = :availabilityStatus
			    AND d.user.accountStatus = :accountStatus
			    AND d.user.role = :role
			    AND (
			        d.temporarilyDeferredUntil IS NULL
			        OR d.temporarilyDeferredUntil <= :today
			    )
			""")
	List<Donor> findPotentialMatchingDonors(@Param("bloodGroups") Collection<String> bloodGroups,
			@Param("availabilityStatus") String availabilityStatus, @Param("accountStatus") String accountStatus,
			@Param("role") String role, @Param("today") LocalDate today);
}
