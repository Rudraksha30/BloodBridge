package com.bloodbridge.service;

import org.springframework.stereotype.Service;

import com.bloodbridge.repository.AppealRepository;

@Service
public class AppealService {

    private final AppealRepository appealRepository;

    public AppealService(AppealRepository appealRepository) {
        this.appealRepository = appealRepository;
    }

}
