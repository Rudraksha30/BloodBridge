package com.bloodbridge.controller;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import com.bloodbridge.dto.NotificationResponse;
import com.bloodbridge.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> getMyNotifications(
            @AuthenticationPrincipal Jwt jwt) {

        return notificationService.getMyNotifications(jwt.getSubject());
    }

    @GetMapping("/unread-count")
    public long getUnreadCount(@AuthenticationPrincipal Jwt jwt) {

        return notificationService.getUnreadCount(jwt.getSubject());
    }

    @PatchMapping("/{notificationId}/read")
    public String markAsRead(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long notificationId) {

        return notificationService.markAsRead(
                jwt.getSubject(), notificationId);
    }

    @PatchMapping("/read-all")
    public String markAllAsRead(@AuthenticationPrincipal Jwt jwt) {

        return notificationService.markAllAsRead(jwt.getSubject());
    }
}
