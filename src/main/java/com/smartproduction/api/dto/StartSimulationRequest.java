package com.smartproduction.api.dto;

import jakarta.validation.constraints.Min;

/**
 * Request payload for POST /api/simulation/start.
 */
public class StartSimulationRequest {

    @Min(value = 1, message = "capacity must be at least 1")
    private Integer capacity = 5;

    @Min(value = 1, message = "totalItems must be at least 1")
    private Integer totalItems = 10;

    public StartSimulationRequest() {
    }

    public StartSimulationRequest(Integer capacity, Integer totalItems) {
        if (capacity != null) this.capacity = capacity;
        if (totalItems != null) this.totalItems = totalItems;
    }

    public Integer getCapacity() {
        return capacity != null ? capacity : 5;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Integer getTotalItems() {
        return totalItems != null ? totalItems : 10;
    }

    public void setTotalItems(Integer totalItems) {
        this.totalItems = totalItems;
    }
}
