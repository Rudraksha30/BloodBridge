package com.bloodbridge.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.bloodbridge.entity.Badge;
import com.bloodbridge.repository.BadgeRepository;

@Component
public class BadgeDataInitializer implements CommandLineRunner {

    private final BadgeRepository badgeRepository;

    public BadgeDataInitializer(BadgeRepository badgeRepository) {
        this.badgeRepository = badgeRepository;
    }

    @Override
    public void run(String... args) {

        addBadge(
            "First Donation",
            "Awarded for completing your first BloodBridge donation.",
            1
        );

        addBadge(
            "Helping Hand",
            "Awarded after completing 5 BloodBridge donations.",
            5
        );

        addBadge(
            "Lifesaver",
            "Awarded after completing 10 BloodBridge donations.",
            10
        );

        addBadge(
            "BloodBridge Champion",
            "Awarded after completing 25 BloodBridge donations.",
            25
        );
    }

    private void addBadge(String name, String description, int milestone) {

        if (badgeRepository.findByDonationMilestone(milestone).isEmpty()) {

            Badge badge = new Badge();
            badge.setBadgeName(name);
            badge.setDescription(description);
            badge.setDonationMilestone(milestone);

            badgeRepository.save(badge);
        }
    }
}
