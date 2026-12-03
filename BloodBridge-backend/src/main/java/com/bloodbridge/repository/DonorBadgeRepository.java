package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.DonorBadge;

public interface DonorBadgeRepository extends JpaRepository<DonorBadge, Long> {

}
