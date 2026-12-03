package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloodbridge.entity.Hospital;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {

	Optional<Hospital> findByUser_Email(String email);

	List<Hospital> findByVerificationStatusOrderByHospitalIdAsc(String verificationStatus);
}
