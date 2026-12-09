package com.bloodbridge;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class BloodBridgeBackendApplication {

    public static void main(String[] args) {
        SpringApplication.run(
                BloodBridgeBackendApplication.class,
                args
        );
    }
}
