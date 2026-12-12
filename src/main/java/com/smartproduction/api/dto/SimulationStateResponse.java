package com.smartproduction.api.dto;

import com.smartproduction.simulation.SimulationState;

import java.util.List;
import java.util.Map;

public class SimulationStateResponse {

    private String status;
    private int bufferCapacity;
    private int totalItems;
    private List<Integer> bufferContents;
    private int remainingItems;
    private int producedCount;
    private int consumedCount;
    private int logicalEmptySlots;
    private int logicalFullSlots;
    private int rawEmptyPermits;
    private int rawFullPermits;
    private boolean producerAlive;
    private boolean consumerAlive;
    private Map<String, Boolean> invariants;

    public static SimulationStateResponse fromState(SimulationState state) {
        return fromState(state, 0);
    }

    public static SimulationStateResponse fromState(SimulationState state, int totalItems) {
        SimulationStateResponse resp = new SimulationStateResponse();
        resp.status = state.getStatus().name();
        resp.bufferCapacity = state.getBufferCapacity();
        resp.totalItems = totalItems;
        resp.bufferContents = state.getBufferContents();
        resp.remainingItems = state.getRemainingItems();
        resp.producedCount = state.getTotalProduced();
        resp.consumedCount = state.getTotalConsumed();
        resp.logicalEmptySlots = state.getLogicalEmptySlots();
        resp.logicalFullSlots = state.getLogicalFullSlots();
        resp.rawEmptyPermits = state.getRawEmptyPermits();
        resp.rawFullPermits = state.getRawFullPermits();
        resp.producerAlive = state.isProducerAlive();
        resp.consumerAlive = state.isConsumerAlive();

        boolean inv1 = resp.producedCount == (resp.consumedCount + resp.remainingItems);
        boolean inv2 = (resp.logicalEmptySlots + resp.logicalFullSlots) == resp.bufferCapacity;
        resp.invariants = Map.of(
                "producedEqualsConsumedPlusRemaining", inv1,
                "logicalSlotsEqualCapacity", inv2
        );

        return resp;
    }

    public static SimulationStateResponse unstarted(int defaultCapacity) {
        return unstarted(defaultCapacity, 10);
    }

    public static SimulationStateResponse unstarted(int defaultCapacity, int defaultTotalItems) {
        SimulationStateResponse resp = new SimulationStateResponse();
        resp.status = "UNSTARTED";
        resp.bufferCapacity = defaultCapacity;
        resp.totalItems = defaultTotalItems;
        resp.bufferContents = List.of();
        resp.remainingItems = 0;
        resp.producedCount = 0;
        resp.consumedCount = 0;
        resp.logicalEmptySlots = defaultCapacity;
        resp.logicalFullSlots = 0;
        resp.rawEmptyPermits = defaultCapacity;
        resp.rawFullPermits = 0;
        resp.producerAlive = false;
        resp.consumerAlive = false;
        resp.invariants = Map.of(
                "producedEqualsConsumedPlusRemaining", true,
                "logicalSlotsEqualCapacity", true
        );
        return resp;
    }

    public String getStatus() { return status; }
    public int getBufferCapacity() { return bufferCapacity; }
    public int getTotalItems() { return totalItems; }
    public List<Integer> getBufferContents() { return bufferContents; }
    public int getRemainingItems() { return remainingItems; }
    public int getProducedCount() { return producedCount; }
    public int getConsumedCount() { return consumedCount; }
    public int getLogicalEmptySlots() { return logicalEmptySlots; }
    public int getLogicalFullSlots() { return logicalFullSlots; }
    public int getRawEmptyPermits() { return rawEmptyPermits; }
    public int getRawFullPermits() { return rawFullPermits; }
    public boolean isProducerAlive() { return producerAlive; }
    public boolean isConsumerAlive() { return consumerAlive; }
    public Map<String, Boolean> getInvariants() { return invariants; }
}
