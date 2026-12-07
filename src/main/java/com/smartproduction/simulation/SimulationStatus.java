package com.smartproduction.simulation;

/**
 * Represents the lifecycle state of one simulation run.
 *
 * RUNNING   - producer and/or consumer threads are active.
 * PAUSED    - threads are alive but held in PauseController.awaitIfPaused().
 * STOPPED   - the S command was issued; workers were interrupted early.
 * COMPLETED - all items produced and consumed; workers finished naturally.
 */
public enum SimulationStatus {
    RUNNING,
    PAUSED,
    STOPPED,
    COMPLETED
}
