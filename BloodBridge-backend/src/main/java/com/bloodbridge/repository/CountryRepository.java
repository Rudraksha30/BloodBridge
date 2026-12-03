package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Country;

public interface CountryRepository extends JpaRepository<Country, Long> {

}
