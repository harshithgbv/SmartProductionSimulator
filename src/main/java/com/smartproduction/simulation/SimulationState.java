package com.smartproduction.simulation;

import com.smartproduction.buffer.BufferSnapshot;

import java.util.List;

/**
 * An immutable point-in-time snapshot of the complete simulation state.
 *
 * Thread safety:
 *   All fields are final and immutable.
 *   Buffer information is provided via an immutable BufferSnapshot captured atomically
 *   under SharedBuffer's ReentrantLock.
 */
public final class SimulationState {

    // ── Status ────────────────────────────────────────────────────────
    private final SimulationStatus status;

    // ── Atomic Buffer Snapshot ────────────────────────────────────────
    private final BufferSnapshot bufferSnapshot;

    // ── Thread liveness ───────────────────────────────────────────────
    private final boolean producerAlive;
    private final boolean consumerAlive;

    public SimulationState(
            SimulationStatus status,
            BufferSnapshot bufferSnapshot,
            boolean producerAlive,
            boolean consumerAlive) {

        this.status         = status;
        this.bufferSnapshot = bufferSnapshot;
        this.producerAlive  = producerAlive;
        this.consumerAlive  = consumerAlive;
    }

    // ── Status ────────────────────────────────────────────────────────

    public SimulationStatus getStatus() {
        return status;
    }

    // ── Thread Liveness ───────────────────────────────────────────────

    public boolean isProducerAlive() {
        return producerAlive;
    }

    public boolean isConsumerAlive() {
        return consumerAlive;
    }

    // ── Buffer & Metric Accessors (Delegated to BufferSnapshot) ────────

    public BufferSnapshot getBufferSnapshot() {
        return bufferSnapshot;
    }

    public int getBufferCapacity() {
        return bufferSnapshot.getBufferCapacity();
    }

    public List<Integer> getBufferContents() {
        return bufferSnapshot.getBufferContents();
    }

    public int getRemainingItems() {
        return bufferSnapshot.getRemainingItems();
    }

    public int getTotalProduced() {
        return bufferSnapshot.getProducedCount();
    }

    public int getTotalConsumed() {
        return bufferSnapshot.getConsumedCount();
    }

    public int getRawEmptyPermits() {
        return bufferSnapshot.getRawEmptyPermits();
    }

    public int getRawFullPermits() {
        return bufferSnapshot.getRawFullPermits();
    }

    public int getLogicalEmptySlots() {
        return bufferSnapshot.getLogicalEmptySlots();
    }

    public int getLogicalFullSlots() {
        return bufferSnapshot.getLogicalFullSlots();
    }

    // Backward-compatible permit getters
    public int getEmptyPermits() {
        return bufferSnapshot.getRawEmptyPermits();
    }

    public int getFullPermits() {
        return bufferSnapshot.getRawFullPermits();
    }

    @Override
    public String toString() {
        return String.format(
            "[SimulationState | status=%-9s | prod=%d | cons=%d | rem=%d" +
            " | rawEmpty=%d | rawFull=%d | logEmpty=%d | logFull=%d | cap=%d" +
            " | producer=%s | consumer=%s | buffer=%s]",
            status,
            getTotalProduced(),
            getTotalConsumed(),
            getRemainingItems(),
            getRawEmptyPermits(),
            getRawFullPermits(),
            getLogicalEmptySlots(),
            getLogicalFullSlots(),
            getBufferCapacity(),
            producerAlive ? "ALIVE" : "DONE",
            consumerAlive ? "ALIVE" : "DONE",
            getBufferContents()
        );
    }
}
