package com.bloodbridge.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.PasswordResetRequest;
import com.bloodbridge.dto.VerifyOtpRequest;
import com.bloodbridge.dto.ResetPasswordRequest;
import com.bloodbridge.entity.PasswordResetToken;
import com.bloodbridge.entity.User;
import com.bloodbridge.repository.PasswordResetTokenRepository;
import com.bloodbridge.repository.UserRepository;

@Service
public class PasswordResetService {

	private final UserRepository userRepository;
	private final PasswordResetTokenRepository resetTokenRepository;
	private final PasswordEncoder passwordEncoder;
	private final EmailService emailService;

	private final SecureRandom secureRandom = new SecureRandom();

	@Value("${app.password-reset.otp-expiration-minutes:10}")
	private int otpExpirationMinutes;

	@Value("${app.password-reset.reset-token-expiration-minutes:10}")
	private int resetTokenExpirationMinutes;

	@Value("${app.password-reset.request-cooldown-seconds:60}")
	private int requestCooldownSeconds;

	@Value("${app.password-reset.max-attempts:5}")
	private int maxAttempts;

	public PasswordResetService(UserRepository userRepository, PasswordResetTokenRepository resetTokenRepository,
			PasswordEncoder passwordEncoder, EmailService emailService) {

		this.userRepository = userRepository;
		this.resetTokenRepository = resetTokenRepository;
		this.passwordEncoder = passwordEncoder;
		this.emailService = emailService;
	}

	// REQUEST OTP
	@Transactional
	public Map<String, String> requestOtp(PasswordResetRequest request) {

		String email = request.getEmail().trim();

		User user = userRepository.findByEmail(email).orElse(null);

		String genericMessage = "If an account exists with this email, a password reset OTP will be sent.";

		if (user == null) {
			return Map.of("message", genericMessage);
		}

		LocalDateTime now = LocalDateTime.now();

		PasswordResetToken resetRecord = resetTokenRepository.findByUser_UserId(user.getUserId())
				.orElseGet(PasswordResetToken::new);

		if (resetRecord.getId() != null && resetRecord.getCreatedAt() != null
				&& resetRecord.getCreatedAt().plusSeconds(requestCooldownSeconds).isAfter(now)) {

			return Map.of("message", genericMessage);
		}

		String otp = String.format("%06d", secureRandom.nextInt(1000000));

		resetRecord.setUser(user);
		resetRecord.setOtpHash(passwordEncoder.encode(otp));
		resetRecord.setExpiresAt(now.plusMinutes(otpExpirationMinutes));
		resetRecord.setAttempts(0);
		resetRecord.setVerified(false);
		resetRecord.setResetTokenHash(null);
		resetRecord.setResetTokenExpiresAt(null);
		resetRecord.setUsed(false);
		resetRecord.setCreatedAt(now);

		resetTokenRepository.save(resetRecord);

		emailService.sendPasswordResetOtp(email, otp);

		return Map.of("message", genericMessage);
	}

	// VERIFY OTP
	@Transactional(noRollbackFor = ResponseStatusException.class)
	public Map<String, String> verifyOtp(VerifyOtpRequest request) {

		User user = userRepository.findByEmail(request.getEmail().trim())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP"));

		PasswordResetToken resetRecord = resetTokenRepository.findByUser_UserId(user.getUserId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP"));

		if (resetRecord.isUsed() || resetRecord.isVerified() || resetRecord.getOtpHash() == null
				|| resetRecord.getExpiresAt() == null || resetRecord.getExpiresAt().isBefore(LocalDateTime.now())
				|| resetRecord.getAttempts() >= maxAttempts) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
		}

		if (!passwordEncoder.matches(request.getOtp(), resetRecord.getOtpHash())) {

			resetRecord.setAttempts(resetRecord.getAttempts() + 1);
			resetTokenRepository.save(resetRecord);

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired OTP");
		}

		String resetToken = UUID.randomUUID().toString();

		resetRecord.setVerified(true);
		resetRecord.setOtpHash(null);
		resetRecord.setResetTokenHash(hashResetToken(resetToken));
		resetRecord.setResetTokenExpiresAt(LocalDateTime.now().plusMinutes(resetTokenExpirationMinutes));

		resetTokenRepository.save(resetRecord);

		return Map.of("message", "OTP verified successfully", "resetToken", resetToken);
	}

	// RESET PASSWORD
	@Transactional
	public Map<String, String> resetPassword(ResetPasswordRequest request) {

		String newPassword = request.getNewPassword();

		if (!newPassword.equals(request.getConfirmPassword())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "New password and confirm password do not match");
		}

		String passwordPattern = "^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9])\\S{8,100}$";

		if (!newPassword.matches(passwordPattern)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
					"Password must contain at least 8 characters, uppercase and lowercase letters, a number and a special character, with no spaces");
		}

		String tokenHash = hashResetToken(request.getResetToken());

		PasswordResetToken resetRecord = resetTokenRepository.findByResetTokenHash(tokenHash).orElseThrow(
				() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token"));

		if (!resetRecord.isVerified() || resetRecord.isUsed() || resetRecord.getResetTokenExpiresAt() == null
				|| resetRecord.getResetTokenExpiresAt().isBefore(LocalDateTime.now())) {

			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset token");
		}

		User user = resetRecord.getUser();

		user.setPassword(passwordEncoder.encode(newPassword));
		userRepository.save(user);

		resetRecord.setUsed(true);
		resetRecord.setVerified(false);
		resetRecord.setResetTokenHash(null);
		resetRecord.setResetTokenExpiresAt(null);

		resetTokenRepository.save(resetRecord);

		return Map.of("message", "Your password has been reset successfully. Please log in with your new password.");
	}

	private String hashResetToken(String resetToken) {

		try {
			MessageDigest digest = MessageDigest.getInstance("SHA-256");

			byte[] hash = digest.digest(resetToken.getBytes(StandardCharsets.UTF_8));

			return HexFormat.of().formatHex(hash);

		} catch (NoSuchAlgorithmException exception) {
			throw new IllegalStateException("Unable to process password reset token", exception);
		}
	}
}