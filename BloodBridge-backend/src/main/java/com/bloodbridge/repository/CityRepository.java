package com.bloodbridge.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.City;

public interface CityRepository extends JpaRepository<City, Long> {

    List<City> findByState_StateId(Long stateId);

}
