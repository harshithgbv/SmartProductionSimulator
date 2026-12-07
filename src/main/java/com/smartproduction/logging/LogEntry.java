package com.smartproduction.logging;

import java.time.Instant;

/**
 * An immutable log entry representing an event in the simulation.
 */
public final class LogEntry {

    private final Instant timestamp;
    private final String level;
    private final String message;

    public LogEntry(String level, String message) {
        this.timestamp = Instant.now();
        this.level = level;
        this.message = message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public String getLevel() {
        return level;
    }

    public String getMessage() {
        return message;
    }

    @Override
    public String toString() {
        return String.format("[%s] [%s] %s", timestamp, level, message);
    }
}
