package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloodbridge.entity.BloodRequest;

public interface BloodRequestRepository extends JpaRepository<BloodRequest, Long> {

    List<BloodRequest> findByHospital_HospitalIdOrderByCreatedAtDesc(
            Long hospitalId
    );

    Optional<BloodRequest> findByRequestIdAndHospital_HospitalId(
            Long requestId,
            Long hospitalId
    );
}
