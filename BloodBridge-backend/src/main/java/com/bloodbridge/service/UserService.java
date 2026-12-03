package com.bloodbridge.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import jakarta.persistence.EntityNotFoundException;

import com.bloodbridge.dto.AuthResponse;
import com.bloodbridge.dto.LoginRequest;
import com.bloodbridge.dto.DonorRegistrationRequest;
import com.bloodbridge.dto.HospitalRegistrationRequest;

import com.bloodbridge.entity.User;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Locality;

import com.bloodbridge.repository.UserRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.HospitalRepository;
import com.bloodbridge.repository.LocalityRepository;

import com.bloodbridge.exception.DuplicateResourceException;
import com.bloodbridge.exception.InvalidCredentialsException;

import com.bloodbridge.security.JwtService;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DonorRepository donorRepository;
    private final HospitalRepository hospitalRepository;
    private final LocalityRepository localityRepository;
    private final JwtService jwtService;

    public UserService(UserRepository userRepository, DonorRepository donorRepository,
            HospitalRepository hospitalRepository, LocalityRepository localityRepository,
            PasswordEncoder passwordEncoder, JwtService jwtService) {

        this.userRepository = userRepository;
        this.donorRepository = donorRepository;
        this.hospitalRepository = hospitalRepository;
        this.localityRepository = localityRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // USER LOGIN
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new InvalidCredentialsException("Invalid email or password");
        }

        if (!"ACTIVE".equals(user.getAccountStatus())) {
            throw new RuntimeException("Account is not active");
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(user.getUserId(), user.getFullName(), user.getEmail(), user.getRole(),
                "Login successful", token);
    }

    // DONOR REGISTRATION
    @Transactional
    public AuthResponse registerDonor(DonorRegistrationRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email is already registered");
        }

        // Find the selected locality
        Locality locality = localityRepository.findById(request.getLocalityId())
                .orElseThrow(() -> new EntityNotFoundException("Selected locality was not found"));

        // Create user account
        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole("DONOR");
        user.setAccountStatus("ACTIVE");

        User savedUser = userRepository.save(user);

        // Create donor profile
        Donor donor = new Donor();
        donor.setUser(savedUser);
        donor.setDateOfBirth(request.getDateOfBirth());
        donor.setBloodGroup(request.getBloodGroup());
        donor.setWeightKg(request.getWeightKg());
        donor.setHeightCm(request.getHeightCm());

        donor.setLocality(locality);
        donor.setPincode(request.getPincode());

        // Keep the existing location field updated for compatibility
        donor.setLocation(locality.getLocalityName());

        donor.setAvailabilityStatus("UNAVAILABLE");
        donor.setReliabilityScore(100);

        donorRepository.save(donor);

        return new AuthResponse(savedUser.getUserId(), savedUser.getFullName(), savedUser.getEmail(),
                savedUser.getRole(), "Donor registration successful");
    }

    // HOSPITAL REGISTRATION
    @Transactional
    public AuthResponse registerHospital(HospitalRegistrationRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email is already registered");
        }

        // Find the selected locality
        Locality locality = localityRepository.findById(request.getLocalityId())
                .orElseThrow(() -> new EntityNotFoundException("Selected locality was not found"));

        // Create user account
        User user = new User();
        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole("HOSPITAL");
        user.setAccountStatus("ACTIVE");

        User savedUser = userRepository.save(user);

        // Create hospital profile
        Hospital hospital = new Hospital();
        hospital.setUser(savedUser);
        hospital.setHospitalName(request.getHospitalName());
        hospital.setRegistrationNumber(request.getRegistrationNumber());
        hospital.setRegistrationAuthority(request.getRegistrationAuthority());
        hospital.setHospitalType(request.getHospitalType());
        hospital.setOfficialEmail(request.getOfficialEmail());
        hospital.setAddress(request.getAddress());

        hospital.setLocality(locality);
        hospital.setPincode(request.getPincode());

        // Keep existing city and state fields updated from the selected locality
        hospital.setCity(locality.getCity().getCityName());
        hospital.setState(locality.getCity().getState().getStateName());

        hospital.setVerificationDocument(request.getVerificationDocument());
        hospital.setVerificationStatus("PENDING");

        hospitalRepository.save(hospital);

        return new AuthResponse(savedUser.getUserId(), savedUser.getFullName(), savedUser.getEmail(),
                savedUser.getRole(), "Hospital registration successful. Awaiting admin verification");
    }
}
