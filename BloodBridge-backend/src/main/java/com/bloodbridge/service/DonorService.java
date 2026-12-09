package com.bloodbridge.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.bloodbridge.dto.DonorBadgeResponse;
import com.bloodbridge.dto.DonorProfileResponse;
import com.bloodbridge.entity.Donor;
import com.bloodbridge.entity.DonorBadge;
import com.bloodbridge.entity.Locality;
import com.bloodbridge.repository.DonorBadgeRepository;
import com.bloodbridge.repository.DonorRepository;

@Service
public class DonorService {

    private final DonorRepository donorRepository;
    private final DonorBadgeRepository donorBadgeRepository;

    public DonorService(
            DonorRepository donorRepository,
            DonorBadgeRepository donorBadgeRepository) {

        this.donorRepository = donorRepository;
        this.donorBadgeRepository = donorBadgeRepository;
    }

    @Transactional(readOnly = true)
    public DonorProfileResponse getDonorProfile(String email) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Donor profile not found."
                ));

        Locality locality = donor.getLocality();

        String localityName = null;
        String cityName = null;
        String stateName = null;
        String countryName = null;

        if (locality != null) {
            localityName = locality.getLocalityName();

            if (locality.getCity() != null) {
                cityName = locality.getCity().getCityName();

                if (locality.getCity().getState() != null) {
                    stateName = locality.getCity()
                            .getState().getStateName();

                    if (locality.getCity().getState().getCountry() != null) {
                        countryName = locality.getCity()
                                .getState()
                                .getCountry()
                                .getCountryName();
                    }
                }
            }
        }

        return new DonorProfileResponse(
                donor.getDonorId(),
                donor.getUser().getFullName(),
                donor.getUser().getEmail(),
                donor.getUser().getPhoneNumber(),
                donor.getDateOfBirth(),
                donor.getBloodGroup(),
                donor.getWeightKg(),
                donor.getHeightCm(),
                localityName,
                cityName,
                stateName,
                countryName,
                donor.getPincode(),
                donor.getAvailabilityStatus(),
                donor.getReliabilityScore(),
                donor.getLastDonationDate(),
                donor.getTemporarilyDeferredUntil()
        );
    }

    @Transactional
    public DonorProfileResponse updateAvailability(
            String email,
            String availabilityStatus) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Donor profile not found."
                ));

        donor.setAvailabilityStatus(availabilityStatus);

        donorRepository.save(donor);

        return getDonorProfile(email);
    }

    // Get badges earned by the currently logged-in donor.
    @Transactional(readOnly = true)
    public List<DonorBadgeResponse> getMyBadges(String email) {

        Donor donor = donorRepository.findByUser_Email(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Donor profile not found."
                ));

        List<DonorBadge> donorBadges =
                donorBadgeRepository.findByDonor_DonorIdOrderByEarnedAtDesc(
                        donor.getDonorId()
                );

        return donorBadges.stream()
                .map(donorBadge -> new DonorBadgeResponse(
                        donorBadge.getDonorBadgeId(),
                        donorBadge.getBadge().getBadgeName(),
                        donorBadge.getBadge().getDescription(),
                        donorBadge.getBadge().getDonationMilestone(),
                        donorBadge.getEarnedAt()
                ))
                .toList();
    }
}
