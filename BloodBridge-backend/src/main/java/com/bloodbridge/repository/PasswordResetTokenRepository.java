package com.bloodbridge.repository;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.PasswordResetToken;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByUser_UserId(Long userId);

    Optional<PasswordResetToken> findByResetTokenHash(String resetTokenHash);
}