package com.bloodbridge.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

}
