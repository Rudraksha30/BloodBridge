
package com.bloodbridge.repository;

import java.time.LocalDate;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.Query;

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

	@Query("""
			    SELECT d
			    FROM Donor d
			    JOIN FETCH d.user u
			    LEFT JOIN FETCH d.locality l
			    LEFT JOIN FETCH l.city c
			    LEFT JOIN FETCH c.state s
			    WHERE u.role = 'DONOR'
			    ORDER BY d.donorId DESC
			""")
	List<Donor> findAllDonorsWithDetails();

	@Query("""
			    SELECT d
			    FROM Donor d
			    JOIN FETCH d.user u
			    LEFT JOIN FETCH d.locality l
			    LEFT JOIN FETCH l.city c
			    LEFT JOIN FETCH c.state s
			    WHERE u.role = 'DONOR'
			    AND (:search IS NULL OR
			         LOWER(u.fullName) LIKE LOWER(CONCAT('%', :search, '%'))
			         OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
			         OR u.phoneNumber LIKE CONCAT('%', :search, '%'))
			    AND (:bloodGroup IS NULL OR d.bloodGroup = :bloodGroup)
			    AND (:availabilityStatus IS NULL OR d.availabilityStatus = :availabilityStatus)
			    AND (:accountStatus IS NULL OR u.accountStatus = :accountStatus)
			    ORDER BY d.donorId DESC
			""")
	List<Donor> searchAndFilterDonors(@Param("search") String search, @Param("bloodGroup") String bloodGroup,
			@Param("availabilityStatus") String availabilityStatus, @Param("accountStatus") String accountStatus);
}
