package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.bloodbridge.entity.Hospital;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    Optional<Hospital> findByUser_Email(String email);

    List<Hospital> findByVerificationStatusOrderByHospitalIdAsc(
            String verificationStatus
    );

    // Fetch all hospitals with their user and location details
    @Query("""
        SELECT h FROM Hospital h
        JOIN FETCH h.user u
        LEFT JOIN FETCH h.locality l
        LEFT JOIN FETCH l.city c
        LEFT JOIN FETCH c.state s
        ORDER BY h.hospitalId DESC
    """)
    List<Hospital> findAllHospitalsWithDetails();

    // Search and filter hospitals
    @Query("""
        SELECT h FROM Hospital h
        JOIN FETCH h.user u
        LEFT JOIN FETCH h.locality l
        LEFT JOIN FETCH l.city c
        LEFT JOIN FETCH c.state s
        WHERE
            (:search IS NULL OR
                LOWER(h.hospitalName) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(h.registrationNumber) LIKE LOWER(CONCAT('%', :search, '%'))
            )
        AND
            (:verificationStatus IS NULL OR
                h.verificationStatus = :verificationStatus
            )
        ORDER BY h.hospitalId DESC
    """)
    List<Hospital> searchAndFilterHospitals(
            @Param("search") String search,
            @Param("verificationStatus") String verificationStatus
    );
}
