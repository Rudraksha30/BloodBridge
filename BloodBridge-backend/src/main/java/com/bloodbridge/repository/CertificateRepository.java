package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Certificate;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {

}
