package com.bloodbridge.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

	private final JavaMailSender mailSender;

	@Value("${spring.mail.username}")
	private String senderEmail;

	public EmailService(JavaMailSender mailSender) {
		this.mailSender = mailSender;
	}

	public void sendPasswordResetOtp(String recipientEmail, String otp) {

		SimpleMailMessage message = new SimpleMailMessage();

		message.setFrom(senderEmail);
		message.setTo(recipientEmail);
		message.setSubject("BloodBridge - Password Reset OTP");

		message.setText("Hello,\n\n" + "We received a request to reset your BloodBridge account password.\n\n"
				+ "Your OTP is: " + otp + "\n\n" + "This OTP is valid for 10 minutes and can only be used once.\n"
				+ "You have a maximum of 5 attempts to enter the correct OTP.\n\n"
				+ "If you did not request a password reset, you can ignore this email.\n\n" + "Regards,\n"
				+ "BloodBridge Team");

		mailSender.send(message);
	}
}