package com.bloodbridge.service;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.bloodbridge.entity.Country;
import com.bloodbridge.entity.State;
import com.bloodbridge.entity.City;
import com.bloodbridge.entity.Locality;

import com.bloodbridge.repository.CountryRepository;
import com.bloodbridge.repository.StateRepository;
import com.bloodbridge.repository.CityRepository;
import com.bloodbridge.repository.LocalityRepository;

@Component
public class LocationDataInitializer implements CommandLineRunner {

    private final CountryRepository countryRepository;
    private final StateRepository stateRepository;
    private final CityRepository cityRepository;
    private final LocalityRepository localityRepository;

    public LocationDataInitializer(
            CountryRepository countryRepository,
            StateRepository stateRepository,
            CityRepository cityRepository,
            LocalityRepository localityRepository) {

        this.countryRepository = countryRepository;
        this.stateRepository = stateRepository;
        this.cityRepository = cityRepository;
        this.localityRepository = localityRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {

        // Create India if it does not exist
        Country country = countryRepository.findAll()
                .stream()
                .filter(c -> "India".equalsIgnoreCase(c.getCountryName()))
                .findFirst()
                .orElseGet(() -> {
                    Country newCountry = new Country();
                    newCountry.setCountryName("India");
                    return countryRepository.save(newCountry);
                });

        // Create Maharashtra if it does not exist
        State state = stateRepository.findAll()
                .stream()
                .filter(s -> "Maharashtra".equalsIgnoreCase(s.getStateName())
                        && s.getCountry().getCountryId().equals(country.getCountryId()))
                .findFirst()
                .orElseGet(() -> {
                    State newState = new State();
                    newState.setStateName("Maharashtra");
                    newState.setCountry(country);
                    return stateRepository.save(newState);
                });

        // Add cities and their localities
        addCity(state, "Mumbai", List.of(
                "Andheri East",
                "Andheri West",
                "Dadar East",
                "Dadar West",
                "Bandra East",
                "Bandra West",
                "Borivali East",
                "Borivali West"
        ));

        addCity(state, "Thane", List.of(
                "Thane East",
                "Thane West",
                "Majiwada",
                "Ghodbunder Road"
        ));

        addCity(state, "Navi Mumbai", List.of(
                "Vashi",
                "Nerul",
                "Belapur",
                "Kharghar"
        ));

        addCity(state, "Pune", List.of(
                "Shivajinagar",
                "Kothrud",
                "Hadapsar",
                "Hinjawadi"
        ));

        addCity(state, "Nashik", List.of(
                "Panchavati",
                "College Road",
                "Gangapur Road"
        ));

        System.out.println("BloodBridge location data initialized successfully.");
    }

    private void addCity(State state, String cityName, List<String> localityNames) {

        City city = cityRepository.findAll()
                .stream()
                .filter(c -> cityName.equalsIgnoreCase(c.getCityName())
                        && c.getState().getStateId().equals(state.getStateId()))
                .findFirst()
                .orElseGet(() -> {
                    City newCity = new City();
                    newCity.setCityName(cityName);
                    newCity.setState(state);
                    return cityRepository.save(newCity);
                });

        for (String localityName : localityNames) {

            boolean exists = localityRepository.findAll()
                    .stream()
                    .anyMatch(l -> localityName.equalsIgnoreCase(l.getLocalityName())
                            && l.getCity().getCityId().equals(city.getCityId()));

            if (!exists) {
                Locality locality = new Locality();
                locality.setLocalityName(localityName);
                locality.setCity(city);
                localityRepository.save(locality);
            }
        }
    }
}
