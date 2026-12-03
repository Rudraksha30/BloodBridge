package com.bloodbridge.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.bloodbridge.dto.LocationOptionResponse;
import com.bloodbridge.repository.CountryRepository;
import com.bloodbridge.repository.StateRepository;
import com.bloodbridge.repository.CityRepository;
import com.bloodbridge.repository.LocalityRepository;

@Service
@Transactional(readOnly = true)
public class LocationService {

    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final CityRepository cityRepository;
    private final LocalityRepository localityRepository;

    public LocationService(
            CountryRepository countryRepository,
            StateRepository stateRepository,
            CityRepository cityRepository,
            LocalityRepository localityRepository) {

        this.countryRepository = countryRepository;
        this.stateRepository = stateRepository;
        this.cityRepository = cityRepository;
        this.localityRepository = localityRepository;
    }

    public List<LocationOptionResponse> getCountries() {
        return countryRepository.findAll()
                .stream()
                .map(country -> new LocationOptionResponse(
                        country.getCountryId(),
                        country.getCountryName()))
                .toList();
    }

    public List<LocationOptionResponse> getStates(Long countryId) {
        return stateRepository.findByCountry_CountryId(countryId)
                .stream()
                .map(state -> new LocationOptionResponse(
                        state.getStateId(),
                        state.getStateName()))
                .toList();
    }

    public List<LocationOptionResponse> getCities(Long stateId) {
        return cityRepository.findByState_StateId(stateId)
                .stream()
                .map(city -> new LocationOptionResponse(
                        city.getCityId(),
                        city.getCityName()))
                .toList();
    }

    public List<LocationOptionResponse> getLocalities(Long cityId) {
        return localityRepository.findByCity_CityId(cityId)
                .stream()
                .map(locality -> new LocationOptionResponse(
                        locality.getLocalityId(),
                        locality.getLocalityName()))
                .toList();
    }
}
