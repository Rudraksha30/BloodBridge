package com.bloodbridge.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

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

	// Approximate locality-centre coordinates.
	private static final Map<String, double[]> LOCALITY_COORDINATES = Map.ofEntries(

			// Mumbai
			Map.entry("Andheri East", new double[] { 19.1197, 72.8464 }),
			Map.entry("Andheri West", new double[] { 19.1364, 72.8277 }),
			Map.entry("Dadar East", new double[] { 19.0180, 72.8430 }),
			Map.entry("Dadar West", new double[] { 19.0190, 72.8300 }),
			Map.entry("Bandra East", new double[] { 19.0550, 72.8400 }),
			Map.entry("Bandra West", new double[] { 19.0600, 72.8360 }),
			Map.entry("Borivali East", new double[] { 19.2290, 72.8640 }),
			Map.entry("Borivali West", new double[] { 19.2300, 72.8560 }),

			// Thane
			Map.entry("Thane East", new double[] { 19.1860, 72.9750 }),
			Map.entry("Thane West", new double[] { 19.2183, 72.9781 }),
			Map.entry("Majiwada", new double[] { 19.2050, 72.9770 }),
			Map.entry("Ghodbunder Road", new double[] { 19.2450, 72.9700 }),

			// Navi Mumbai
			Map.entry("Vashi", new double[] { 19.0770, 72.9980 }),
			Map.entry("Nerul", new double[] { 19.0330, 73.0190 }),
			Map.entry("Belapur", new double[] { 19.0170, 73.0390 }),
			Map.entry("Kharghar", new double[] { 19.0470, 73.0690 }),

			// Pune
			Map.entry("Shivajinagar", new double[] { 18.5308, 73.8475 }),
			Map.entry("Kothrud", new double[] { 18.5074, 73.8077 }),
			Map.entry("Hadapsar", new double[] { 18.5089, 73.9260 }),
			Map.entry("Hinjawadi", new double[] { 18.5912, 73.7389 }),

			// Nashik
			Map.entry("Panchavati", new double[] { 20.0110, 73.7900 }),
			Map.entry("College Road", new double[] { 20.0060, 73.7630 }),
			Map.entry("Gangapur Road", new double[] { 20.0010, 73.7380 }));

	public LocationDataInitializer(CountryRepository countryRepository, StateRepository stateRepository,
			CityRepository cityRepository, LocalityRepository localityRepository) {

		this.countryRepository = countryRepository;
		this.stateRepository = stateRepository;
		this.cityRepository = cityRepository;
		this.localityRepository = localityRepository;
	}

	@Override
	@Transactional
	public void run(String... args) {

		// Create India if it does not exist.
		Country country = countryRepository.findAll().stream().filter(c -> "India".equalsIgnoreCase(c.getCountryName()))
				.findFirst().orElseGet(() -> {
					Country newCountry = new Country();
					newCountry.setCountryName("India");
					return countryRepository.save(newCountry);
				});

		// Create Maharashtra if it does not exist.
		State state = stateRepository.findAll().stream().filter(s -> "Maharashtra".equalsIgnoreCase(s.getStateName())
				&& s.getCountry().getCountryId().equals(country.getCountryId())).findFirst().orElseGet(() -> {
					State newState = new State();
					newState.setStateName("Maharashtra");
					newState.setCountry(country);
					return stateRepository.save(newState);
				});

		// Mumbai
		addCity(state, "Mumbai", List.of("Andheri East", "Andheri West", "Dadar East", "Dadar West", "Bandra East",
				"Bandra West", "Borivali East", "Borivali West"));

		// Thane
		addCity(state, "Thane", List.of("Thane East", "Thane West", "Majiwada", "Ghodbunder Road"));

		// Navi Mumbai
		addCity(state, "Navi Mumbai", List.of("Vashi", "Nerul", "Belapur", "Kharghar"));

		// Pune
		addCity(state, "Pune", List.of("Shivajinagar", "Kothrud", "Hadapsar", "Hinjawadi"));

		// Nashik
		addCity(state, "Nashik", List.of("Panchavati", "College Road", "Gangapur Road"));

		System.out.println("BloodBridge location data and coordinates initialized successfully.");
	}

	private void addCity(State state, String cityName, List<String> localityNames) {

		City city = cityRepository.findAll().stream().filter(
				c -> cityName.equalsIgnoreCase(c.getCityName()) && c.getState().getStateId().equals(state.getStateId()))
				.findFirst().orElseGet(() -> {
					City newCity = new City();
					newCity.setCityName(cityName);
					newCity.setState(state);
					return cityRepository.save(newCity);
				});

		for (String localityName : localityNames) {

			Locality locality = localityRepository.findAll().stream()
					.filter(l -> localityName.equalsIgnoreCase(l.getLocalityName())
							&& l.getCity().getCityId().equals(city.getCityId()))
					.findFirst().orElseGet(() -> {
						Locality newLocality = new Locality();
						newLocality.setLocalityName(localityName);
						newLocality.setCity(city);
						return newLocality;
					});

			double[] coordinates = LOCALITY_COORDINATES.get(localityName);

			if (coordinates != null) {
				locality.setLatitude(BigDecimal.valueOf(coordinates[0]));
				locality.setLongitude(BigDecimal.valueOf(coordinates[1]));
			}

			localityRepository.save(locality);
		}
	}
}
