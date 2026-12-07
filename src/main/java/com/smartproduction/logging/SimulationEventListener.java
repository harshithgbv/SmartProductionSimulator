package com.smartproduction.logging;

@FunctionalInterface
public interface SimulationEventListener {
    void onEvent(String level, String message);
}
