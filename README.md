# Smart Production Simulator

A Java-based Producer-Consumer simulation that demonstrates Operating System synchronization concepts through an interactive web dashboard.

## Overview

Smart Production Simulator is an interactive application designed to demonstrate the classic **Producer-Consumer problem** using a bounded buffer and thread synchronization.

The application allows users to control a production simulation and observe how producer and consumer threads coordinate while accessing shared resources.

It combines Operating Systems concepts with a Spring Boot backend and a browser-based dashboard.

## Key Features

- Producer and Consumer worker threads
- Bounded buffer with configurable capacity
- Counting semaphore-based synchronization
- Mutual exclusion using ReentrantLock
- Real-time buffer visualization (5-slot single-row desktop & responsive mobile layout)
- Interactive **OS Concepts Explorer** companion panel synced with live simulator state
- Start, Pause, Resume, Stop and Reset controls
- Production and consumption metrics
- Simulation logging
- REST API integration
- Automated tests

## Interactive OS Concepts Explorer

The web dashboard uses a two-panel layout pairing the **Production Simulator** (left panel) with an interactive **OS Concepts Explorer** (right panel) featuring topic tabs, overview index back navigation, sequential Previous/Next controls, and live simulation state bindings across five sections:

1. **Semaphore:** Explains `wait()` (`P()`) and `signal()` (`V()`), binary vs. counting semaphores, overflow/underflow prevention, pseudocode, and a live telemetry bar reflecting `empty.availablePermits()` and `full.availablePermits()` in `SharedBuffer`.
2. **Mutex:** Covers mutual exclusion, critical sections, race conditions, and how `ReentrantLock` guards `SharedBuffer` mutations and atomic `BufferSnapshot` reads.
3. **Producer–Consumer Problem:** Presents the classic bounded-buffer semaphore algorithm (`mutex = 1`, `empty = 5`, `full = 0`), step-by-step walkthrough, deadlock-prevention lock ordering, and a comparison against the actual Java implementation (`tryAcquire(500ms)`, `ReentrantLock`, and `PauseController`).
4. **Buffer Management:** Explains limited buffer capacity, overflow, underflow, logical vs. raw slot states, and includes a live 5-slot buffer model synchronized in real time with the engine.
5. **Process Synchronization:** Explains thread coordination, shared resource invariants, and displays the Producer–Consumer synchronization workflow diagram alongside live thread liveness telemetry.

## Operating System Concepts Demonstrated

| Concept | Implementation |
|---|---|
| Producer-Consumer Problem | Producer and Consumer threads |
| Bounded Buffer | Shared buffer with limited capacity |
| Counting Semaphores | `empty` and `full` permits |
| Mutual Exclusion | `ReentrantLock` |
| Thread Synchronization | Coordination between worker threads |
| Race Condition Prevention | Controlled access to shared resources |

### Semaphore Synchronization

The simulation uses two counting semaphores:

- **Empty:** Tracks the available buffer slots.
- **Full:** Tracks the number of occupied buffer slots.

The ReentrantLock protects the critical section during shared-buffer operations.

The expected buffer invariant is:

`Empty Permits + Full Permits = Buffer Capacity`

The production invariant is:

`Total Produced - Total Consumed = Current Buffer Count`

## Technology Stack

- Java 25 runtime (compiled with `--release 21` for Spring Boot compatibility)
- Spring Boot 3.4.3
- Maven
- Spring Boot REST API
- HTML, CSS and JavaScript (ES Modules)
- JUnit / Spring Boot Test

## Project Structure

```text
SmartProductionSimulator/
|-- .mvn/
|-- mvnw
|-- mvnw.cmd
|-- pom.xml
|-- README.md
|-- screenshots/
+-- src/
    |-- main/
    |   |-- java/
    |   |   +-- com/smartproduction/
    |   |       |-- api/
    |   |       |-- buffer/
    |   |       |-- consumer/
    |   |       |-- logging/
    |   |       |-- main/
    |   |       |-- producer/
    |   |       +-- simulation/
    |   +-- resources/
    |       |-- application.properties
    |       +-- static/
    |           |-- index.html
    |           |-- css/
    |           |   |-- components.css
    |           |   |-- explorer.css
    |           |   |-- layout.css
    |           |   |-- logs.css
    |           |   +-- variables.css
    |           +-- js/
    |               |-- api.js
    |               |-- app.js
    |               |-- state.js
    |               +-- components/
    |                   |-- bufferView.js
    |                   |-- controlsView.js
    |                   |-- explorerView.js
    |                   |-- logView.js
    |                   +-- metricsView.js
    +-- test/
        +-- java/
```

## Requirements

- JDK 21 or later
- Windows, Linux or macOS
- Internet connection for the initial Maven dependency download

## How to Run

Clone the repository:

```bash
git clone https://github.com/harshithgbv/SmartProductionSimulator.git
```

Navigate into the project:

```bash
cd SmartProductionSimulator
```

Run the application on Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

Alternatively, build the executable JAR:

```powershell
.\mvnw.cmd clean package
```

Run the generated JAR:

```powershell
java -jar target/SmartProductionSimulator-1.0.0-SNAPSHOT.jar
```

Open the dashboard:

```text
http://localhost:8080
```

## Testing

The project has successfully completed its automated Maven test suite.

| Test result | Count |
|---|---:|
| Tests executed | 18 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |

Build status: **BUILD SUCCESS**

## Dashboard

Dashboard screenshots are available in the `screenshots/` directory, including the latest two-panel **Production Simulator + OS Concepts Explorer** capture (`screenshots/dashboard-os-explorer.png`).

## Learning Objectives

This project demonstrates practical applications of:

- Operating System process and thread synchronization
- Semaphore-based resource coordination
- Critical-section protection
- Bounded buffer management
- Producer-Consumer synchronization
- Java application development
- REST API and frontend integration

## Author

**Harshith Gowda B V**

GitHub: [@harshithgbv](https://github.com/harshithgbv)

---

Developed as an Operating Systems mini project.
