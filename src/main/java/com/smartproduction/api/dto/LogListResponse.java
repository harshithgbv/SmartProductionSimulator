package com.smartproduction.api.dto;

import com.smartproduction.logging.LogEntry;

import java.util.List;

public class LogListResponse {

    private List<LogEntry> logs;
    private int count;

    public LogListResponse(List<LogEntry> logs) {
        this.logs = logs;
        this.count = logs != null ? logs.size() : 0;
    }

    public List<LogEntry> getLogs() {
        return logs;
    }

    public int getCount() {
        return count;
    }
}
