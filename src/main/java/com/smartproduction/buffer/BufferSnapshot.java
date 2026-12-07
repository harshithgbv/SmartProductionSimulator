package com.smartproduction.buffer;

import java.util.Collections;
import java.util.List;

/**
 * An immutable, atomically-captured point-in-time snapshot of the SharedBuffer state.
 *
 * All fields are captured in a single critical section guarded by the buffer's ReentrantLock.
 *
 * Consistency Guarantees:
 * 1. producedCount == consumedCount + remainingItems (strictly holds at all times).
 * 2. logicalEmptySlots + logicalFullSlots == bufferCapacity (strictly holds at all times).
 * 3. rawEmptyPermits and rawFullPermits represent the instantaneous return of
 *    empty.availablePermits() and full.availablePermits().
 *
 * Concurrency Note on Semaphores:
 *   In classic OS Producer-Consumer implementations, an item transfer is a multi-step sequence
 *   (acquire semaphore -> lock mutex -> modify buffer -> unlock mutex -> release semaphore).
 *   During the brief in-flight interval between a semaphore permit acquisition and its paired
 *   release, rawEmptyPermits + rawFullPermits may temporarily equal (bufferCapacity - 1).
 *   The logical slots (capacity - buffer.size() and buffer.size()) provide the exact instantaneous
 *   buffer occupancy, while raw permits reflect the instantaneous semaphore resource counters.
 */
public final class BufferSnapshot {

    private final List<Integer> bufferContents;
    private final int producedCount;
    private final int consumedCount;
    private final int remainingItems;
    private final int rawEmptyPermits;
    private final int rawFullPermits;
    private final int logicalEmptySlots;
    private final int logicalFullSlots;
    private final int bufferCapacity;

    public BufferSnapshot(
            List<Integer> bufferContents,
            int producedCount,
            int consumedCount,
            int rawEmptyPermits,
            int rawFullPermits,
            int bufferCapacity) {

        this.bufferContents = Collections.unmodifiableList(bufferContents);
        this.producedCount = producedCount;
        this.consumedCount = consumedCount;
        this.remainingItems = bufferContents.size();
        this.rawEmptyPermits = rawEmptyPermits;
        this.rawFullPermits = rawFullPermits;
        this.bufferCapacity = bufferCapacity;
        this.logicalFullSlots = bufferContents.size();
        this.logicalEmptySlots = bufferCapacity - this.logicalFullSlots;
    }

    public List<Integer> getBufferContents() {
        return bufferContents;
    }

    public int getProducedCount() {
        return producedCount;
    }

    public int getConsumedCount() {
        return consumedCount;
    }

    public int getRemainingItems() {
        return remainingItems;
    }

    public int getRawEmptyPermits() {
        return rawEmptyPermits;
    }

    public int getRawFullPermits() {
        return rawFullPermits;
    }

    public int getLogicalEmptySlots() {
        return logicalEmptySlots;
    }

    public int getLogicalFullSlots() {
        return logicalFullSlots;
    }

    public int getBufferCapacity() {
        return bufferCapacity;
    }

    @Override
    public String toString() {
        return String.format(
            "[BufferSnapshot | cap=%d | items=%s (rem=%d) | prod=%d | cons=%d | rawEmpty=%d | rawFull=%d | logEmpty=%d | logFull=%d]",
            bufferCapacity, bufferContents, remainingItems, producedCount, consumedCount,
            rawEmptyPermits, rawFullPermits, logicalEmptySlots, logicalFullSlots
        );
    }
}
