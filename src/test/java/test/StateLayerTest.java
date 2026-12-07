package test;

import com.smartproduction.buffer.BufferSnapshot;
import com.smartproduction.simulation.SimulationManager;
import com.smartproduction.simulation.SimulationState;
import com.smartproduction.simulation.SimulationStatus;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

public class StateLayerTest {

    @Test
    public void testActiveConcurrentSamplingStress() throws Exception {
        for (int i = 1; i <= 3; i++) {
            runActiveConcurrentSampling(i);
        }
    }

    private void runActiveConcurrentSampling(int runIndex) throws Exception {
        BlockingQueue<String> commands = new LinkedBlockingQueue<>();
        SimulationManager manager = new SimulationManager(5, 10, commands);

        Thread simThread = new Thread(manager::startSimulation, "StressSimThread-" + runIndex);
        simThread.start();

        AtomicBoolean running = new AtomicBoolean(true);
        AtomicInteger sampleCount = new AtomicInteger(0);

        Thread samplerThread = new Thread(() -> {
            while (running.get()) {
                SimulationState state = manager.getSimulationState();
                sampleCount.incrementAndGet();
                assertStateInvariants(state, "Active-Sampler");
                try {
                    Thread.sleep(50);
                } catch (InterruptedException e) {
                    break;
                }
            }
        }, "StateSampler-" + runIndex);

        samplerThread.start();

        simThread.join();
        running.set(false);
        samplerThread.join();

        SimulationState finalState = manager.getSimulationState();
        assertEquals(SimulationStatus.COMPLETED, finalState.getStatus());
        assertEquals(10, finalState.getTotalProduced());
        assertEquals(10, finalState.getTotalConsumed());
        assertEquals(0, finalState.getRemainingItems());
        assertEquals(5, finalState.getRawEmptyPermits());
        assertEquals(0, finalState.getRawFullPermits());
        assertStateInvariants(finalState, "Final-State");
    }

    @Test
    public void testPauseResumeFlow() throws Exception {
        BlockingQueue<String> commands = new LinkedBlockingQueue<>();
        SimulationManager manager = new SimulationManager(5, 10, commands);

        Thread simThread = new Thread(manager::startSimulation, "SimPauseResumeThread");
        simThread.start();

        Thread.sleep(1200);
        commands.put("P");
        Thread.sleep(500);

        SimulationState pausedState = manager.getSimulationState();
        assertEquals(SimulationStatus.PAUSED, pausedState.getStatus());
        assertStateInvariants(pausedState, "Paused-State");

        int prodBefore = pausedState.getTotalProduced();
        Thread.sleep(600);
        SimulationState pausedState2 = manager.getSimulationState();
        assertEquals(prodBefore, pausedState2.getTotalProduced());

        commands.put("R");
        Thread.sleep(400);

        SimulationState resumedState = manager.getSimulationState();
        assertEquals(SimulationStatus.RUNNING, resumedState.getStatus());
        assertStateInvariants(resumedState, "Resumed-State");

        simThread.join();
        SimulationState completedState = manager.getSimulationState();
        assertEquals(SimulationStatus.COMPLETED, completedState.getStatus());
        assertStateInvariants(completedState, "Completed-After-Resume");
    }

    @Test
    public void testStopFlow() throws Exception {
        BlockingQueue<String> commands = new LinkedBlockingQueue<>();
        SimulationManager manager = new SimulationManager(5, 10, commands);

        Thread simThread = new Thread(manager::startSimulation, "SimStopThread");
        simThread.start();

        Thread.sleep(1500);
        commands.put("S");

        simThread.join();

        SimulationState stoppedState = manager.getSimulationState();
        assertEquals(SimulationStatus.STOPPED, stoppedState.getStatus());
        assertFalse(stoppedState.isProducerAlive());
        assertFalse(stoppedState.isConsumerAlive());
        assertStateInvariants(stoppedState, "Stopped-State");
    }

    @Test
    public void testImmutabilityOfSnapshot() {
        BlockingQueue<String> commands = new LinkedBlockingQueue<>();
        SimulationManager manager = new SimulationManager(5, 10, commands);

        SimulationState state = manager.getSimulationState();
        List<Integer> list = state.getBufferContents();
        assertThrows(UnsupportedOperationException.class, () -> list.add(999));

        BufferSnapshot snapshot = state.getBufferSnapshot();
        assertThrows(UnsupportedOperationException.class, () -> snapshot.getBufferContents().clear());
    }

    private void assertStateInvariants(SimulationState state, String context) {
        int prod = state.getTotalProduced();
        int cons = state.getTotalConsumed();
        int rem = state.getRemainingItems();
        int cap = state.getBufferCapacity();
        int logEmpty = state.getLogicalEmptySlots();
        int logFull = state.getLogicalFullSlots();
        int rawEmpty = state.getRawEmptyPermits();
        int rawFull = state.getRawFullPermits();

        assertEquals(prod, cons + rem, "[" + context + "] Invariant Violation: Produced != Consumed + Remaining");
        assertEquals(cap, logEmpty + logFull, "[" + context + "] Invariant Violation: LogicalEmpty + LogicalFull != Cap");
        assertEquals(rem, logFull, "[" + context + "] Invariant Violation: LogicalFull != Remaining");

        assertTrue(rawEmpty >= 0 && rawEmpty <= cap, "[" + context + "] RawEmptyPermits out of bounds");
        assertTrue(rawFull >= 0 && rawFull <= cap, "[" + context + "] RawFullPermits out of bounds");
    }
}
