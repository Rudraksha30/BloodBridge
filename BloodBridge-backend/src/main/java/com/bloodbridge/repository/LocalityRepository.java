package com.bloodbridge.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Locality;

public interface LocalityRepository extends JpaRepository<Locality, Long> {

    List<Locality> findByCity_CityId(Long cityId);

}
