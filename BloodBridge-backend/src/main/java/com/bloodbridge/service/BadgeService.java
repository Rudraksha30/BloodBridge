package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.BadgeRepository;

@Service
public class BadgeService {

    private final BadgeRepository badgeRepository;

    public BadgeService(BadgeRepository badgeRepository) {
        this.badgeRepository = badgeRepository;
    }

}
