package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Donation;

public interface DonationRepository extends JpaRepository<Donation, Long> {

}
