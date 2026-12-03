package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

}
