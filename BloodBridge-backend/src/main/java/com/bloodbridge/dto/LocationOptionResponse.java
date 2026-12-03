package com.bloodbridge.dto;

public class LocationOptionResponse {

    private Long id;
    private String name;

    public LocationOptionResponse(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}
