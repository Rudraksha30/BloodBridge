package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Appeal;

public interface AppealRepository extends JpaRepository<Appeal, Long> {

}
