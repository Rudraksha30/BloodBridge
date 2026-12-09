package com.bloodbridge.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.DonorBadge;

public interface DonorBadgeRepository extends JpaRepository<DonorBadge, Long> {

    boolean existsByDonor_DonorIdAndBadge_BadgeId(
        Long donorId, Long badgeId
    );

    List<DonorBadge> findByDonor_DonorIdOrderByEarnedAtDesc(Long donorId);
}
