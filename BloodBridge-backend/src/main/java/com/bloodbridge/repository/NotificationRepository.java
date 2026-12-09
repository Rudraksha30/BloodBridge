package com.bloodbridge.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.bloodbridge.entity.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

	List<Notification> findByUser_UserIdOrderByCreatedAtDesc(Long userId);

	long countByUser_UserIdAndIsReadFalse(Long userId);
}
