package com.smartproduction.logging;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentLinkedDeque;

/**
 * Thread-safe, bounded in-memory circular activity log.
 * Prevents unbounded memory growth by discarding oldest entries when capacity is exceeded.
 */
public class SimulationLogBuffer {

    private final int maxCapacity;
    private final ConcurrentLinkedDeque<LogEntry> logs = new ConcurrentLinkedDeque<>();

    public SimulationLogBuffer(int maxCapacity) {
        this.maxCapacity = maxCapacity;
    }

    public SimulationLogBuffer() {
        this(200); // Default keep last 200 messages
    }

    public void log(String level, String message) {
        logs.addLast(new LogEntry(level, message));
        while (logs.size() > maxCapacity) {
            logs.pollFirst();
        }
    }

    public void info(String message) {
        log("INFO", message);
    }

    public void warn(String message) {
        log("WARN", message);
    }

    public void error(String message) {
        log("ERROR", message);
    }

    public List<LogEntry> getLogs() {
        return new ArrayList<>(logs);
    }

    public void clear() {
        logs.clear();
    }
}
