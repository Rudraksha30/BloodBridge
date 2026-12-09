package com.bloodbridge.repository;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Badge;

public interface BadgeRepository extends JpaRepository<Badge, Long> {

	Optional<Badge> findByDonationMilestone(Integer donationMilestone);
}
