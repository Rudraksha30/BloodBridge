package com.bloodbridge.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.PotentialDonorResponse;
import com.bloodbridge.entity.BloodRequest;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.Hospital;
import com.bloodbridge.entity.Locality;
import com.bloodbridge.repository.BloodRequestRepository;
import com.bloodbridge.repository.DonorRepository;
import com.bloodbridge.repository.HospitalRepository;

@Service
public class DonorMatchingService {

    private final DonorRepository donorRepository;
    private final BloodRequestRepository bloodRequestRepository;
    private final HospitalRepository hospitalRepository;

    private static final double EARTH_RADIUS_KM = 6371.0;

    private static final List<Double> ALLOWED_RADII =
            List.of(5.0, 10.0, 15.0, 25.0, 50.0);

    public DonorMatchingService(
            DonorRepository donorRepository,
            BloodRequestRepository bloodRequestRepository,
            HospitalRepository hospitalRepository) {

        this.donorRepository = donorRepository;
        this.bloodRequestRepository = bloodRequestRepository;
        this.hospitalRepository = hospitalRepository;
    }

    private static final Map<String, List<String>> BLOOD_GROUP_MATCHES = Map.of(
        "A+", List.of("A+", "A-", "O+", "O-"),
        "A-", List.of("A-", "O-"),
        "B+", List.of("B+", "B-", "O+", "O-"),
        "B-", List.of("B-", "O-"),
        "AB+", List.of("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"),
        "AB-", List.of("A-", "B-", "AB-", "O-"),
        "O+", List.of("O+", "O-"),
        "O-", List.of("O-")
    );

    @Transactional(readOnly = true)
    public List<PotentialDonorResponse> findPotentialDonors(
            String email,
            Long requestId,
            double radiusKm) {

        if (!ALLOWED_RADII.contains(radiusKm)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid search radius. Choose 5, 10, 15, 25 or 50 km."
            );
        }

        Hospital hospital = hospitalRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Hospital profile not found."
                ));

        if (!"VERIFIED".equals(hospital.getVerificationStatus())) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Your hospital must be verified to view potential donors."
            );
        }

        BloodRequest bloodRequest =
                bloodRequestRepository.findByRequestIdAndHospital_HospitalId(
                    requestId,
                    hospital.getHospitalId()
                ).orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Blood request not found."
                ));

        if (!"OPEN".equals(bloodRequest.getRequestStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request is not open."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        if (bloodRequest.getRequiredBy() == null
                || !bloodRequest.getRequiredBy().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request has passed its required-by time."
            );
        }

        if (bloodRequest.getExpiresAt() != null
                && !bloodRequest.getExpiresAt().isAfter(now)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "This blood request has expired."
            );
        }

        Locality hospitalLocality = hospital.getLocality();

        if (!hasCoordinates(hospitalLocality)) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Your hospital locality does not have valid coordinates. Please update its location."
            );
        }

        List<String> compatibleGroups =
                BLOOD_GROUP_MATCHES.get(bloodRequest.getBloodGroup());

        if (compatibleGroups == null) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid blood group in the blood request."
            );
        }

        List<Donor> donors = donorRepository.findPotentialMatchingDonors(
            compatibleGroups,
            "AVAILABLE",
            "ACTIVE",
            "DONOR",
            LocalDate.now()
        );

        double hospitalLatitude =
                hospitalLocality.getLatitude().doubleValue();

        double hospitalLongitude =
                hospitalLocality.getLongitude().doubleValue();

        return donors.stream()
                .map(donor -> convertToResponse(
                    donor,
                    hospitalLatitude,
                    hospitalLongitude,
                    radiusKm
                ))
                .sorted(
                    Comparator.comparing(
                        PotentialDonorResponse::getWithinSearchRadius,
                        Comparator.reverseOrder()
                    ).thenComparing(
                        response -> response.getDistanceKm() == null
                                ? Double.MAX_VALUE
                                : response.getDistanceKm()
                    )
                )
                .toList();
    }

    private PotentialDonorResponse convertToResponse(
            Donor donor,
            double hospitalLatitude,
            double hospitalLongitude,
            double radiusKm) {

        PotentialDonorResponse response = new PotentialDonorResponse();

        response.setDonorId(donor.getDonorId());
        response.setBloodGroup(donor.getBloodGroup());

        Locality donorLocality = donor.getLocality();

        if (donorLocality != null) {

            response.setLocalityName(
                donorLocality.getLocalityName()
            );

            if (donorLocality.getCity() != null) {

                response.setCityName(
                    donorLocality.getCity().getCityName()
                );

                if (donorLocality.getCity().getState() != null) {
                    response.setStateName(
                        donorLocality.getCity()
                                .getState().getStateName()
                    );
                }
            }
        }

        if (hasCoordinates(donorLocality)) {

            double distance = calculateDistance(
                hospitalLatitude,
                hospitalLongitude,
                donorLocality.getLatitude().doubleValue(),
                donorLocality.getLongitude().doubleValue()
            );

            response.setDistanceKm(
                Math.round(distance * 10.0) / 10.0
            );

            response.setWithinSearchRadius(distance <= radiusKm);

        } else {

            response.setDistanceKm(null);
            response.setWithinSearchRadius(false);
        }

        return response;
    }

    private boolean hasCoordinates(Locality locality) {

        return locality != null
                && locality.getLatitude() != null
                && locality.getLongitude() != null
                && locality.getLatitude().doubleValue() >= -90
                && locality.getLatitude().doubleValue() <= 90
                && locality.getLongitude().doubleValue() >= -180
                && locality.getLongitude().doubleValue() <= 180;
    }

    private double calculateDistance(
            double latitude1,
            double longitude1,
            double latitude2,
            double longitude2) {

        double lat1 = Math.toRadians(latitude1);
        double lat2 = Math.toRadians(latitude2);

        double deltaLatitude =
                Math.toRadians(latitude2 - latitude1);

        double deltaLongitude =
                Math.toRadians(longitude2 - longitude1);

        double a = Math.sin(deltaLatitude / 2)
                * Math.sin(deltaLatitude / 2)
                + Math.cos(lat1) * Math.cos(lat2)
                * Math.sin(deltaLongitude / 2)
                * Math.sin(deltaLongitude / 2);

        double c = 2 * Math.atan2(
                Math.sqrt(a),
                Math.sqrt(1 - a)
        );

        return EARTH_RADIUS_KM * c;
    }
}
