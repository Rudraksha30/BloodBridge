package com.bloodbridge.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findAllByOrderByCreatedAtDesc();
}