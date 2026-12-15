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

	// Find the nearest 20 eligible donors within the selected radius.
	@Query(value = """
			SELECT d.*
			FROM donors d
			INNER JOIN users u ON d.user_id = u.user_id
			INNER JOIN localities l ON d.locality_id = l.locality_id
			WHERE d.blood_group IN (:bloodGroups)
			AND d.availability_status = :availabilityStatus
			AND u.account_status = :accountStatus
			AND u.role = :role
			AND (
			    d.temporarily_deferred_until IS NULL
			    OR d.temporarily_deferred_until <= :today
			)
			AND l.latitude IS NOT NULL
			AND l.longitude IS NOT NULL
			AND l.latitude BETWEEN -90 AND 90
			AND l.longitude BETWEEN -180 AND 180
			AND ST_Distance_Sphere(
			    POINT(l.longitude, l.latitude),
			    POINT(:hospitalLongitude, :hospitalLatitude)
			) <= (:radiusKm * 1000)
			ORDER BY ST_Distance_Sphere(
			    POINT(l.longitude, l.latitude),
			    POINT(:hospitalLongitude, :hospitalLatitude)
			) ASC
			LIMIT 20
			""", nativeQuery = true)
	List<Donor> findNearestMatchingDonors(@Param("bloodGroups") Collection<String> bloodGroups,
			@Param("availabilityStatus") String availabilityStatus, @Param("accountStatus") String accountStatus,
			@Param("role") String role, @Param("today") LocalDate today,
			@Param("hospitalLatitude") double hospitalLatitude, @Param("hospitalLongitude") double hospitalLongitude,
			@Param("radiusKm") double radiusKm);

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
