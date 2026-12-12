package com.smartproduction.api.service;

import com.smartproduction.api.dto.ApiResponse;
import com.smartproduction.api.dto.SimulationStateResponse;
import com.smartproduction.logging.LogEntry;
import com.smartproduction.logging.SimulationLogBuffer;
import com.smartproduction.simulation.SimulationManager;
import com.smartproduction.simulation.SimulationState;
import com.smartproduction.simulation.SimulationStatus;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

/**
 * Singleton service managing the lifecycle and execution of a single active simulation.
 */
@Service
public class SimulationService {

    private final ReentrantLock lifecycleLock = new ReentrantLock();

    private final SimulationLogBuffer logBuffer = new SimulationLogBuffer(300);

    private SimulationManager currentManager;
    private Thread simulationThread;
    private BlockingQueue<String> commandQueue;
    private int currentCapacity = 5;
    private int currentTotalItems = 10;

    public ApiResponse startSimulation(int capacity, int totalItems) {
        lifecycleLock.lock();
        try {
            if (currentManager != null) {
                SimulationState state = currentManager.getSimulationState();
                SimulationStatus status = state.getStatus();
                if (status == SimulationStatus.RUNNING || status == SimulationStatus.PAUSED || (simulationThread != null && simulationThread.isAlive())) {
                    return new ApiResponse(false, "Cannot start simulation: A simulation is already " + status.name() + ".", status.name());
                }
            }

            // Ensure previous thread has completely terminated before replacing
            if (simulationThread != null && simulationThread.isAlive()) {
                try {
                    simulationThread.join(2000);
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                }
            }

            this.currentCapacity = capacity;
            this.currentTotalItems = totalItems;
            this.commandQueue = new LinkedBlockingQueue<>();
            this.currentManager = new SimulationManager(capacity, totalItems, commandQueue, logBuffer::log);

            logBuffer.info("Starting new simulation: capacity=" + capacity + ", totalItems=" + totalItems);

            this.simulationThread = new Thread(() -> {
                try {
                    currentManager.startSimulation();
                    logBuffer.info("Simulation execution finished.");
                } catch (Exception e) {
                    logBuffer.error("Simulation error: " + e.getMessage());
                }
            }, "SimulationEngineThread");

            this.simulationThread.start();

            return new ApiResponse(true, "Simulation started successfully.", "RUNNING");
        } finally {
            lifecycleLock.unlock();
        }
    }

    public ApiResponse pauseSimulation() {
        lifecycleLock.lock();
        try {
            if (currentManager == null) {
                return new ApiResponse(false, "No simulation is currently active.");
            }
            SimulationState state = currentManager.getSimulationState();
            if (state.getStatus() == SimulationStatus.PAUSED) {
                return new ApiResponse(false, "Simulation is already PAUSED.", "PAUSED");
            }
            if (state.getStatus() != SimulationStatus.RUNNING) {
                return new ApiResponse(false, "Cannot pause: Simulation is " + state.getStatus().name() + ".", state.getStatus().name());
            }

            commandQueue.offer("P");
            logBuffer.info("Pause command 'P' dispatched.");
            return new ApiResponse(true, "Pause command accepted.", "PAUSED");
        } finally {
            lifecycleLock.unlock();
        }
    }

    public ApiResponse resumeSimulation() {
        lifecycleLock.lock();
        try {
            if (currentManager == null) {
                return new ApiResponse(false, "No simulation is currently active.");
            }
            SimulationState state = currentManager.getSimulationState();
            if (state.getStatus() == SimulationStatus.RUNNING) {
                return new ApiResponse(false, "Simulation is already RUNNING.", "RUNNING");
            }
            if (state.getStatus() != SimulationStatus.PAUSED) {
                return new ApiResponse(false, "Cannot resume: Simulation is " + state.getStatus().name() + ".", state.getStatus().name());
            }

            commandQueue.offer("R");
            logBuffer.info("Resume command 'R' dispatched.");
            return new ApiResponse(true, "Resume command accepted.", "RUNNING");
        } finally {
            lifecycleLock.unlock();
        }
    }

    public ApiResponse stopSimulation() {
        lifecycleLock.lock();
        try {
            if (currentManager == null) {
                return new ApiResponse(false, "No simulation is currently active.");
            }
            SimulationState state = currentManager.getSimulationState();
            if (state.getStatus() == SimulationStatus.STOPPED) {
                return new ApiResponse(false, "Simulation is already STOPPED.", "STOPPED");
            }
            if (state.getStatus() == SimulationStatus.COMPLETED) {
                return new ApiResponse(false, "Cannot stop: Simulation is already COMPLETED.", "COMPLETED");
            }

            commandQueue.offer("S");
            logBuffer.info("Stop command 'S' dispatched.");
            return new ApiResponse(true, "Stop command accepted.", "STOPPED");
        } finally {
            lifecycleLock.unlock();
        }
    }

    public ApiResponse resetSimulation() {
        lifecycleLock.lock();
        try {
            if (currentManager != null) {
                SimulationState state = currentManager.getSimulationState();
                SimulationStatus status = state.getStatus();
                if (status == SimulationStatus.RUNNING || status == SimulationStatus.PAUSED) {
                    return new ApiResponse(false, "Cannot reset: Simulation is currently " + status.name() + ". Stop it first.", status.name());
                }

                // If stopped or completed, wait for execution thread to finish
                if (simulationThread != null && simulationThread.isAlive()) {
                    try {
                        simulationThread.join(3000);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                }
            }

            currentManager = null;
            simulationThread = null;
            commandQueue = null;
            logBuffer.info("Simulation reset. Ready for next simulation.");
            return new ApiResponse(true, "Simulation reset successfully. Ready to start.");
        } finally {
            lifecycleLock.unlock();
        }
    }

    public SimulationStateResponse getStatus() {
        lifecycleLock.lock();
        try {
            if (currentManager == null) {
                return SimulationStateResponse.unstarted(currentCapacity, currentTotalItems);
            }
            return SimulationStateResponse.fromState(currentManager.getSimulationState(), currentManager.getTotalItems());
        } finally {
            lifecycleLock.unlock();
        }
    }

    public List<LogEntry> getLogs() {
        return logBuffer.getLogs();
    }

    @PreDestroy
    public void cleanup() {
        lifecycleLock.lock();
        try {
            if (currentManager != null && commandQueue != null) {
                commandQueue.offer("S");
                if (simulationThread != null && simulationThread.isAlive()) {
                    try {
                        simulationThread.join(2000);
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                    }
                }
            }
        } finally {
            lifecycleLock.unlock();
        }
    }
}
