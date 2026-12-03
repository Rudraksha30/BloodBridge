package com.bloodbridge.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.bloodbridge.entity.DonorResponse;

public interface DonorResponseRepository
        extends JpaRepository<DonorResponse, Long> {

    boolean existsByBloodRequest_RequestIdAndDonor_DonorId(
            Long requestId,
            Long donorId
    );

    Optional<DonorResponse> findByBloodRequest_RequestIdAndDonor_DonorId(
            Long requestId,
            Long donorId
    );

    List<DonorResponse> findByDonor_DonorIdOrderByCreatedAtDesc(
            Long donorId
    );

    List<DonorResponse> findByBloodRequest_RequestIdOrderByCreatedAtDesc(
            Long requestId
    );
}
