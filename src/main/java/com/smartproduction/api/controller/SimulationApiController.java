package com.smartproduction.api.controller;

import com.smartproduction.api.dto.ApiResponse;
import com.smartproduction.api.dto.LogListResponse;
import com.smartproduction.api.dto.SimulationStateResponse;
import com.smartproduction.api.dto.StartSimulationRequest;
import com.smartproduction.api.service.SimulationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/simulation")
public class SimulationApiController {

    private final SimulationService simulationService;

    public SimulationApiController(SimulationService simulationService) {
        this.simulationService = simulationService;
    }

    @PostMapping("/start")
    public ResponseEntity<ApiResponse> startSimulation(@Valid @RequestBody(required = false) StartSimulationRequest request) {
        if (request == null) {
            request = new StartSimulationRequest();
        }
        ApiResponse resp = simulationService.startSimulation(request.getCapacity(), request.getTotalItems());
        if (!resp.isSuccess()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(resp);
        }
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/pause")
    public ResponseEntity<ApiResponse> pauseSimulation() {
        ApiResponse resp = simulationService.pauseSimulation();
        if (!resp.isSuccess()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(resp);
        }
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/resume")
    public ResponseEntity<ApiResponse> resumeSimulation() {
        ApiResponse resp = simulationService.resumeSimulation();
        if (!resp.isSuccess()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(resp);
        }
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/stop")
    public ResponseEntity<ApiResponse> stopSimulation() {
        ApiResponse resp = simulationService.stopSimulation();
        if (!resp.isSuccess()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(resp);
        }
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/reset")
    public ResponseEntity<ApiResponse> resetSimulation() {
        ApiResponse resp = simulationService.resetSimulation();
        if (!resp.isSuccess()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(resp);
        }
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/status")
    public ResponseEntity<SimulationStateResponse> getStatus() {
        return ResponseEntity.ok(simulationService.getStatus());
    }

    @GetMapping("/logs")
    public ResponseEntity<LogListResponse> getLogs() {
        return ResponseEntity.ok(new LogListResponse(simulationService.getLogs()));
    }
}
