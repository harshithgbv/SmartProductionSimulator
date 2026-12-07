package com.smartproduction.simulation;
import com.smartproduction.buffer.SharedBuffer;
import com.smartproduction.consumer.Consumer;
import com.smartproduction.producer.Producer;
import java.util.concurrent.BlockingQueue;
public class SimulationManager {

    private final int capacity;

    private final SharedBuffer sharedBuffer;

    private final int totalItems;

    private final PauseController pauseController;

    private final BlockingQueue<String> commands;

    private volatile Thread producerThread;
    private volatile Thread consumerThread;

    public SimulationManager(
            int capacity,
            int totalItems,
            BlockingQueue<String> commands) {
        this(capacity, totalItems, commands, null);
    }

    public SimulationManager(
            int capacity,
            int totalItems,
            BlockingQueue<String> commands,
            com.smartproduction.logging.SimulationEventListener eventListener) {

        this.capacity = capacity;
        this.sharedBuffer = new SharedBuffer(capacity, eventListener);
        this.totalItems = totalItems;
        this.pauseController = new PauseController();
        this.commands = commands;
    }

    public void startSimulation() {

        Producer producerTask =
                new Producer(
                        sharedBuffer,
                        totalItems,
                        500,
                        pauseController
                );

        Consumer consumerTask =
                new Consumer(sharedBuffer, totalItems, 800, pauseController);

        producerThread =
                new Thread(producerTask, "Producer");

        consumerThread =
                new Thread(consumerTask, "Consumer");

        System.out.println("Starting simulation...\n");

        producerThread.start();
        consumerThread.start();
        
        Thread controlThread = new Thread(() -> {

        System.out.println("\nCONTROLS:");
        System.out.println("P - Pause");
        System.out.println("R - Resume");
        System.out.println("S - Stop");

        while (true) {

                try {

                String command = commands.take();

                switch (command) {

                        case "P" -> pauseController.pause();

                        case "R" -> pauseController.resume();

                        case "S" -> {

                        pauseController.stop();

                        producerThread.interrupt();
                        consumerThread.interrupt();

                        return;
                        }

                        default -> {
                        // X, Q, or any non-simulation command:
                        // preserve exactly once for the main loop,
                        // then exit cleanly -- never loop back to take().
                        commands.offer(command);
                        return;
                        }

                }

                } catch (InterruptedException e) {

                // Main thread interrupted us after workers finished.
                Thread.currentThread().interrupt();
                return;
                }
        }

        }, "ControlThread");


        controlThread.start();

        try {

            producerThread.join();
            consumerThread.join();
            controlThread.interrupt();
            controlThread.join();

        } catch (InterruptedException e) {

            producerThread.interrupt();
            consumerThread.interrupt();

            Thread.currentThread().interrupt();

            System.out.println("Simulation interrupted.");
            return;
        }

        System.out.println("\n================================");
        System.out.println("       SIMULATION REPORT");
        System.out.println("================================");

        System.out.println("Total Items Produced: " +
                sharedBuffer.getProducedCount());

        System.out.println("Total Items Consumed: " +
                sharedBuffer.getConsumedCount());

        System.out.println("Remaining Items: " +
                sharedBuffer.getRemainingItems());

        System.out.println("Buffer Capacity: " + capacity);

        System.out.println("Empty Slots: " +
                sharedBuffer.getEmptySlots());

        System.out.println("Full Slots: " +
                sharedBuffer.getFullSlots());

        System.out.println("================================");

        if (pauseController.isStopped()) {

        System.out.println("       SIMULATION STOPPED");

        } else {

        System.out.println("      SIMULATION COMPLETED");

        }

        System.out.println("================================");
        }

    public SimulationState getSimulationState() {
        boolean started = producerThread != null && consumerThread != null;
        boolean pAlive = started && producerThread.isAlive();
        boolean cAlive = started && consumerThread.isAlive();

        SimulationStatus status;
        if (!started) {
            status = SimulationStatus.RUNNING;
        } else if (pauseController.isStopped()) {
            status = SimulationStatus.STOPPED;
        } else if (pAlive || cAlive) {
            if (pauseController.isPaused()) {
                status = SimulationStatus.PAUSED;
            } else {
                status = SimulationStatus.RUNNING;
            }
        } else if (sharedBuffer.getConsumedCount() >= totalItems) {
            status = SimulationStatus.COMPLETED;
        } else {
            status = SimulationStatus.RUNNING;
        }

        return new SimulationState(
                status,
                sharedBuffer.getSnapshot(),
                pAlive,
                cAlive
        );
    }

    public PauseController getPauseController() {
        return pauseController;
    }

    public Thread getProducerThread() {
        return producerThread;
    }

    public Thread getConsumerThread() {
        return consumerThread;
    }

    public int getTotalItems() {
        return totalItems;
    }
}
