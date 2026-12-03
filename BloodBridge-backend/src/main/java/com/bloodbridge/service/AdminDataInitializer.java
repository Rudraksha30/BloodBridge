package com.bloodbridge.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.bloodbridge.entity.User;
import com.bloodbridge.repository.UserRepository;

@Component
public class AdminDataInitializer implements CommandLineRunner {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	@Value("${app.admin.email}")
	private String adminEmail;

	@Value("${app.admin.password}")
	private String adminPassword;

	@Value("${app.admin.phone}")
	private String adminPhone;

	@Value("${app.admin.reset-password:false}")
	private boolean resetAdminPassword;

	public AdminDataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {

		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	public void run(String... args) {

		User existingAdmin = userRepository.findByEmail(adminEmail).orElse(null);

		if (existingAdmin != null) {

			if (resetAdminPassword) {

				existingAdmin.setPassword(passwordEncoder.encode(adminPassword));

				existingAdmin.setPhoneNumber(adminPhone);

				userRepository.save(existingAdmin);

				System.out.println("Admin password updated successfully.");

			} else {
				System.out.println("Admin account already exists.");
			}

			return;
		}

		if (userRepository.existsByRole("ADMIN")) {
			System.out.println("Another admin account already exists. No duplicate created.");
			return;
		}

		User admin = new User();

		admin.setFullName("BloodBridge Administrator");
		admin.setEmail(adminEmail);
		admin.setPassword(passwordEncoder.encode(adminPassword));
		admin.setPhoneNumber(adminPhone);
		admin.setRole("ADMIN");
		admin.setAccountStatus("ACTIVE");

		userRepository.save(admin);

		System.out.println("Admin account created successfully.");
	}
}
