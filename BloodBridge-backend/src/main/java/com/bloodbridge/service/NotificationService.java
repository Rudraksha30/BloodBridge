package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.NotificationRepository;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

}
