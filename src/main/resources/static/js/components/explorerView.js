/**
 * Interactive Operating Systems Concepts Explorer Component
 */

const TOPICS = [
  {
    id: 'semaphore',
    shortLabel: 'Semaphore',
    title: '1. Semaphores (Counting & Binary)',
    summary: 'Signaling variables that prevent buffer overflow and underflow using wait() and signal().',
  },
  {
    id: 'mutex',
    shortLabel: 'Mutex',
    title: '2. Mutex & Mutual Exclusion',
    summary: 'Critical section protection against race conditions when mutating shared state.',
  },
  {
    id: 'producer-consumer',
    shortLabel: 'Producer–Consumer',
    title: '3. Producer–Consumer Problem',
    summary: 'Bounded-buffer coordination, classic semaphore algorithm, and actual Java engine mapping.',
  },
  {
    id: 'buffer',
    shortLabel: 'Buffer Management',
    title: '4. Bounded Buffer Management',
    summary: 'Fixed-capacity FIFO buffer behavior, overflow/underflow prevention, and live 5-slot view.',
  },
  {
    id: 'synchronization',
    shortLabel: 'Synchronization',
    title: '5. Process Synchronization',
    summary: 'Coordinating Producer and Consumer execution order safely across concurrent threads.',
  },
];

export class ExplorerView {
  constructor(panelElement) {
    this.panel = panelElement;
    this.navEl = document.getElementById('explorerNav');
    this.bodyEl = document.getElementById('explorerBody');
    this.backBtn = document.getElementById('btnExplorerBack');
    this.prevBtn = document.getElementById('btnExplorerPrev');
    this.nextBtn = document.getElementById('btnExplorerNext');
    this.pageIndicatorEl = document.getElementById('explorerPageIndicator');

    this.activeTopic = 'semaphore';
    this.latestStatusData = null;

    this.bindEvents();
    this.renderTopicShell();
  }

  bindEvents() {
    if (this.navEl) {
      this.navEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-topic]');
        if (!btn) return;
        this.selectTopic(btn.dataset.topic);
      });
    }

    if (this.bodyEl) {
      this.bodyEl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-topic]');
        if (!card) return;
        this.selectTopic(card.dataset.topic);
      });
    }

    if (this.backBtn) {
      this.backBtn.addEventListener('click', () => this.selectTopic('overview'));
    }

    if (this.prevBtn) {
      this.prevBtn.addEventListener('click', () => {
        const idx = TOPICS.findIndex((t) => t.id === this.activeTopic);
        if (idx > 0) {
          this.selectTopic(TOPICS[idx - 1].id);
        } else if (idx === 0) {
          this.selectTopic('overview');
        }
      });
    }

    if (this.nextBtn) {
      this.nextBtn.addEventListener('click', () => {
        if (this.activeTopic === 'overview') {
          this.selectTopic(TOPICS[0].id);
          return;
        }
        const idx = TOPICS.findIndex((t) => t.id === this.activeTopic);
        if (idx >= 0 && idx < TOPICS.length - 1) {
          this.selectTopic(TOPICS[idx + 1].id);
        }
      });
    }
  }

  selectTopic(topicId) {
    this.activeTopic = topicId;
    this.renderTopicShell();
    this.updateLiveBindings(this.latestStatusData);
  }

  render(statusData) {
    this.latestStatusData = statusData;
    this.updateLiveBindings(statusData);
  }

  renderTopicShell() {
    if (!this.bodyEl) return;

    // Update active tab styling
    if (this.navEl) {
      const tabs = this.navEl.querySelectorAll('[data-topic]');
      tabs.forEach((tab) => {
        tab.classList.toggle('active', tab.dataset.topic === this.activeTopic);
      });
    }

    // Back button visibility
    if (this.backBtn) {
      this.backBtn.classList.toggle('hidden', this.activeTopic === 'overview');
    }

    // Footer Prev/Next state
    const idx = TOPICS.findIndex((t) => t.id === this.activeTopic);
    if (this.prevBtn) {
      this.prevBtn.disabled = this.activeTopic === 'overview';
      this.prevBtn.textContent = idx === 0 ? '← Overview' : '← Previous';
    }
    if (this.nextBtn) {
      this.nextBtn.disabled = idx === TOPICS.length - 1;
    }
    if (this.pageIndicatorEl) {
      this.pageIndicatorEl.textContent =
        this.activeTopic === 'overview'
          ? 'Topics Index (5)'
          : `Topic ${idx + 1} of ${TOPICS.length}`;
    }

    // Render body HTML only on topic switch to preserve user scroll position during live polling
    this.bodyEl.innerHTML = this.getTopicHtml(this.activeTopic);
    this.bodyEl.scrollTop = 0;
  }

  getTopicHtml(topicId) {
    switch (topicId) {
      case 'overview':
        return this.getOverviewHtml();
      case 'semaphore':
        return this.getSemaphoreHtml();
      case 'mutex':
        return this.getMutexHtml();
      case 'producer-consumer':
        return this.getProducerConsumerHtml();
      case 'buffer':
        return this.getBufferHtml();
      case 'synchronization':
        return this.getSynchronizationHtml();
      default:
        return this.getSemaphoreHtml();
    }
  }

  getOverviewHtml() {
    const cards = TOPICS.map(
      (t) => `
      <button type="button" class="concept-index-card" data-topic="${t.id}">
        <div>
          <div class="concept-index-title">${t.title}</div>
          <div class="concept-index-desc">${t.summary}</div>
        </div>
        <span class="concept-index-arrow">→</span>
      </button>`
    ).join('');

    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Interactive OS Study Guide</span>
        <h3 class="concept-title">OS Concepts Overview</h3>
        <p class="concept-lead">
          Select any Operating Systems topic below to study the theory alongside live metrics from the running Java Producer–Consumer engine on the left.
        </p>
      </div>
      <div class="concept-index-list">
        ${cards}
      </div>
    `;
  }

  getSemaphoreHtml() {
    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Topic 1 of 5 • Signaling Primitive</span>
        <h3 class="concept-title">Semaphore</h3>
        <p class="concept-lead">
          A <strong>semaphore</strong> is an integer synchronization variable (introduced by Edsger Dijkstra) accessed only through two atomic operations: <span class="edu-inline-code">wait()</span> and <span class="edu-inline-code">signal()</span>.
        </p>
      </div>

      <div class="live-telemetry-bar">
        <div class="telemetry-pill">
          <span class="telemetry-label">Empty Permits</span>
          <span id="expLiveEmptyPermits" class="telemetry-value">5</span>
        </div>
        <div class="telemetry-pill">
          <span class="telemetry-label">Full Permits</span>
          <span id="expLiveFullPermits" class="telemetry-value">0</span>
        </div>
        <div class="telemetry-pill">
          <span class="telemetry-label">Buffer Capacity</span>
          <span id="expLiveCapacitySem" class="telemetry-value">5</span>
        </div>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Why Are Semaphores Required?</div>
        <p class="edu-text">
          Without semaphores, threads would either corrupt the buffer by inserting/removing out of turn or waste 100% CPU busy-waiting in a loop. Semaphores let threads sleep cleanly until space or data becomes available.
        </p>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Core Operations: wait() &amp; signal()</div>
        <ul class="edu-list">
          <li><strong><span class="edu-inline-code">wait(S)</span> (also called <span class="edu-inline-code">P()</span>):</strong> Decrements semaphore <span class="edu-inline-code">S</span> by 1. If <span class="edu-inline-code">S &lt; 0</span> (or 0 permits remain in Java), the calling thread blocks until another thread releases a permit.</li>
          <li><strong><span class="edu-inline-code">signal(S)</span> (also called <span class="edu-inline-code">V()</span>):</strong> Increments semaphore <span class="edu-inline-code">S</span> by 1 and wakes up a waiting thread if one is blocked.</li>
        </ul>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Binary vs. Counting Semaphores</div>
        <ul class="edu-list">
          <li><strong>Binary Semaphore:</strong> Integer value is restricted to <span class="edu-inline-code">0</span> or <span class="edu-inline-code">1</span>. Used for signaling a single event or mutual exclusion.</li>
          <li><strong>Counting Semaphore:</strong> Can hold any non-negative integer <span class="edu-inline-code">0..N</span>. Ideal for tracking multiple identical resource units, such as empty and occupied buffer slots.</li>
        </ul>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Preventing Overflow &amp; Underflow</div>
        <ul class="edu-list">
          <li><strong>Prevents Overflow:</strong> Counting semaphore <span class="edu-inline-code">empty</span> starts at <span class="edu-inline-code">5</span>. Producer must acquire <span class="edu-inline-code">empty</span> before writing. When the buffer has 5 items, <span class="edu-inline-code">empty == 0</span> and Producer waits.</li>
          <li><strong>Prevents Underflow:</strong> Counting semaphore <span class="edu-inline-code">full</span> starts at <span class="edu-inline-code">0</span>. Consumer must acquire <span class="edu-inline-code">full</span> before reading. When the buffer is empty, <span class="edu-inline-code">full == 0</span> and Consumer waits.</li>
        </ul>
      </div>

      <div class="code-card">
        <div class="code-card-header">
          <span>Semaphore Operations</span>
          <span class="code-card-badge">Pseudocode</span>
        </div>
        <pre class="code-pre">wait(S):
    while (S &lt;= 0)
        block_current_thread();
    S = S - 1;

signal(S):
    S = S + 1;
    if (threads_waiting_on(S))
        wakeup_one_thread();

// Bounded Buffer Initialization (capacity = 5):
Semaphore empty = 5;   // free slots
Semaphore full  = 0;   // filled slots</pre>
      </div>

      <div class="callout-box implementation">
        <div class="callout-title">Actual Java Implementation (SharedBuffer.java)</div>
        <div>
          This simulator uses real <span class="edu-inline-code">java.util.concurrent.Semaphore</span> objects:
          <span class="edu-inline-code">empty = new Semaphore(capacity)</span> and <span class="edu-inline-code">full = new Semaphore(0)</span>.
          Instead of blocking indefinitely, it calls <span class="edu-inline-code">empty.tryAcquire(500, TimeUnit.MILLISECONDS)</span> and <span class="edu-inline-code">full.tryAcquire(500, TimeUnit.MILLISECONDS)</span> in a loop so waiting events can be reported cleanly and stop interrupts exit promptly.
        </div>
      </div>
    `;
  }

  getMutexHtml() {
    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Topic 2 of 5 • Critical Section Guard</span>
        <h3 class="concept-title">Mutex (Mutual Exclusion)</h3>
        <p class="concept-lead">
          A <strong>mutex</strong> guarantees <em>mutual exclusion</em>: at most one thread can execute inside a protected <strong>critical section</strong> at any instant.
        </p>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Core Definitions</div>
        <ul class="edu-list">
          <li><strong>Critical Section:</strong> Any code block that reads or modifies shared mutable data (for example, adding/removing from <span class="edu-inline-code">ArrayDeque</span> and incrementing counters).</li>
          <li><strong>Race Condition:</strong> A bug where two or more threads access shared data concurrently without locking, causing corrupted structures or lost increments (e.g., two writes interleaving during <span class="edu-inline-code">producedCount++</span>).</li>
          <li><strong>Why Protection Is Necessary:</strong> Semaphores count <em>how many</em> slots are free or full, but both Producer and Consumer can pass their semaphore checks at the same time when the buffer is partially full (e.g., 2 items). Without a mutex, both threads would mutate the queue simultaneously.</li>
        </ul>
      </div>

      <div class="code-card">
        <div class="code-card-header">
          <span>Mutex Critical Section Pattern</span>
          <span class="code-card-badge java">Actual Java Code</span>
        </div>
        <pre class="code-pre">// From SharedBuffer.java
private final ReentrantLock mutex = new ReentrantLock();

public void produce(int item) throws InterruptedException {
    while (!empty.tryAcquire(500, TimeUnit.MILLISECONDS)) { ... }

    mutex.lock();           // Enter critical section
    try {
        buffer.add(item);   // Shared queue mutation
        producedCount++;    // Shared counter update
    } finally {
        mutex.unlock();     // Always release in finally!
    }

    full.release();         // Signal 1 available item
}</pre>
      </div>

      <div class="callout-box implementation">
        <div class="callout-title">How This Project Implements Mutex</div>
        <div>
          Unlike textbook pseudocode that models <span class="edu-inline-code">mutex</span> as a binary semaphore, <span class="edu-inline-code">SharedBuffer.java</span> uses Java's <span class="edu-inline-code">ReentrantLock</span> (true mutex lock with thread ownership).
          It protects <span class="edu-inline-code">produce()</span>, <span class="edu-inline-code">consume()</span>, and atomic state inspection <span class="edu-inline-code">getSnapshot()</span>, ensuring <span class="edu-inline-code">bufferContents</span> and counters are always observed consistently.
        </div>
      </div>

      <div class="callout-box warning">
        <div class="callout-title">Honest Scope Note</div>
        <div>
          Because <span class="edu-inline-code">mutex.lock()</span> is held only for microseconds around in-memory queue operations, the REST API reports thread liveness (<span class="edu-inline-code">producerAlive</span>, <span class="edu-inline-code">consumerAlive</span>) and atomic buffer snapshots rather than exposing a simulated or synthetic mutex-holder status.
        </div>
      </div>
    `;
  }

  getProducerConsumerHtml() {
    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Topic 3 of 5 • Classic Synchronization Problem</span>
        <h3 class="concept-title">Producer–Consumer Problem</h3>
        <p class="concept-lead">
          Also known as the <strong>Bounded Buffer Problem</strong>: two concurrent processes share a fixed-size buffer—one inserts data items and the other removes them.
        </p>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Roles &amp; Synchronization Requirements</div>
        <ul class="edu-list">
          <li><strong>Producer Process:</strong> Generates items sequentially (<span class="edu-inline-code">1..totalItems</span>) and inserts them into the shared buffer. Must wait when buffer is full.</li>
          <li><strong>Consumer Process:</strong> Removes items in FIFO order from the shared buffer and processes them. Must wait when buffer is empty.</li>
          <li><strong>Shared Buffer:</strong> Bounded queue of fixed capacity (default <span class="edu-inline-code">5</span>).</li>
          <li><strong>3 Rules:</strong> (1) No insertion into a full buffer, (2) No removal from an empty buffer, (3) Mutual exclusion inside the critical section—without deadlock.</li>
        </ul>
      </div>

      <div class="code-card">
        <div class="code-card-header">
          <span>Classic Semaphore Algorithm</span>
          <span class="code-card-badge">Theory Pseudocode</span>
        </div>
        <pre class="code-pre">INITIALIZATION:
mutex = 1
empty = 5
full = 0

PRODUCER:
wait(empty)
wait(mutex)

Insert item into buffer

signal(mutex)
signal(full)

CONSUMER:
wait(full)
wait(mutex)

Remove item from buffer

signal(mutex)
signal(empty)</pre>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Step-by-Step Walkthrough</div>
        <ul class="edu-list">
          <li><strong>Step 1 — <span class="edu-inline-code">wait(empty)</span> / <span class="edu-inline-code">wait(full)</span>:</strong> Reserve a slot (Producer checks space; Consumer checks item availability) <em>before</em> locking the buffer.</li>
          <li><strong>Step 2 — <span class="edu-inline-code">wait(mutex)</span>:</strong> Lock the buffer so only one thread modifies it at a time. (Reversing Steps 1 and 2 would cause <strong>deadlock</strong> if a thread held <span class="edu-inline-code">mutex</span> while sleeping on an empty/full slot!)</li>
          <li><strong>Step 3 — Critical Section:</strong> Insert or remove the single item safely.</li>
          <li><strong>Step 4 — <span class="edu-inline-code">signal(mutex)</span>:</strong> Unlock the buffer immediately after mutation.</li>
          <li><strong>Step 5 — <span class="edu-inline-code">signal(full)</span> / <span class="edu-inline-code">signal(empty)</span>:</strong> Notify the partner thread that a new item or free slot is now ready.</li>
        </ul>
      </div>

      <div class="callout-box implementation">
        <div class="callout-title">Theory Pseudocode vs. Actual Java Implementation</div>
        <div>
          <ul class="edu-list">
            <li><strong>Mutex Type:</strong> Theory uses binary semaphore <span class="edu-inline-code">mutex = 1</span>; our Java engine uses <span class="edu-inline-code">ReentrantLock</span> (<span class="edu-inline-code">mutex.lock()</span> / <span class="edu-inline-code">unlock()</span>).</li>
            <li><strong>Timed Acquisition:</strong> Instead of raw blocking <span class="edu-inline-code">acquire()</span>, <span class="edu-inline-code">SharedBuffer</span> loops on <span class="edu-inline-code">tryAcquire(500ms)</span> to print waiting status and stay responsive to interrupts.</li>
            <li><strong>Lifecycle Control:</strong> <span class="edu-inline-code">Producer</span> (500 ms delay) and <span class="edu-inline-code">Consumer</span> (800 ms delay) also check <span class="edu-inline-code">PauseController.awaitIfPaused()</span> (Java <span class="edu-inline-code">synchronized</span>/<span class="edu-inline-code">wait()</span>/<span class="edu-inline-code">notifyAll()</span>) outside the buffer lock.</li>
          </ul>
        </div>
      </div>
    `;
  }

  getBufferHtml() {
    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Topic 4 of 5 • Memory &amp; Queue Bounds</span>
        <h3 class="concept-title">Buffer Management</h3>
        <p class="concept-lead">
          A <strong>buffer</strong> is a temporary FIFO memory area that decouples Producer speed (<span class="edu-inline-code">500 ms</span>) from Consumer speed (<span class="edu-inline-code">800 ms</span>).
        </p>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Live 5-Slot Bounded Buffer Model</div>
        <p id="expBufferLiveNote" class="edu-text">
          Representing slots #0–#4 synced directly with the simulator's atomic snapshot:
        </p>
        <div id="expFiveSlotStrip" class="edu-buffer-strip">
          <!-- Populated dynamically by updateLiveBindings() -->
        </div>
        <div class="live-telemetry-bar" style="margin-top: 0.35rem;">
          <div class="telemetry-pill">
            <span class="telemetry-label">Occupied Slots</span>
            <span id="expLiveLogFull" class="telemetry-value">0</span>
          </div>
          <div class="telemetry-pill">
            <span class="telemetry-label">Empty Slots</span>
            <span id="expLiveLogEmpty" class="telemetry-value">5</span>
          </div>
          <div class="telemetry-pill">
            <span class="telemetry-label">Configured Cap</span>
            <span id="expLiveCapBuf" class="telemetry-value">5</span>
          </div>
        </div>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Key Concepts</div>
        <ul class="edu-list">
          <li><strong>Why Capacity Is Limited:</strong> Real operating systems allocate fixed kernel/I/O buffers so a fast producer cannot exhaust system RAM when a consumer slows down.</li>
          <li><strong>Buffer Overflow:</strong> Occurs if a producer tries to insert when all slots are full (<span class="edu-inline-code">size == capacity</span>). Prevented here by <span class="edu-inline-code">empty</span> semaphore permits reaching <span class="edu-inline-code">0</span>.</li>
          <li><strong>Buffer Underflow:</strong> Occurs if a consumer tries to remove from an empty buffer (<span class="edu-inline-code">size == 0</span>). Prevented here by <span class="edu-inline-code">full</span> semaphore permits being <span class="edu-inline-code">0</span>.</li>
          <li><strong>Empty vs. Occupied Slots:</strong> Logical slots strictly satisfy <span class="edu-inline-code">emptySlots + fullSlots = bufferCapacity</span> inside the <span class="edu-inline-code">ReentrantLock</span> snapshot, while raw semaphore permits can briefly differ by 1 during an in-flight transfer between <span class="edu-inline-code">tryAcquire()</span> and <span class="edu-inline-code">release()</span>.</li>
        </ul>
      </div>
    `;
  }

  getSynchronizationHtml() {
    return `
      <div class="concept-section-header">
        <span class="concept-kicker">Topic 5 of 5 • Coordination Flow</span>
        <h3 class="concept-title">Process Synchronization</h3>
        <p class="concept-lead">
          <strong>Process synchronization</strong> coordinates concurrent threads so shared resources stay consistent and operations execute in a safe order.
        </p>
      </div>

      <div class="live-telemetry-bar">
        <div class="telemetry-pill">
          <span class="telemetry-label">Simulation State</span>
          <span id="expLiveSimStatus" class="telemetry-value">UNSTARTED</span>
        </div>
        <div class="telemetry-pill">
          <span class="telemetry-label">Producer Thread</span>
          <span id="expLiveProdAlive" class="telemetry-value">NOT ALIVE</span>
        </div>
        <div class="telemetry-pill">
          <span class="telemetry-label">Consumer Thread</span>
          <span id="expLiveConsAlive" class="telemetry-value">NOT ALIVE</span>
        </div>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Why Synchronization Matters</div>
        <ul class="edu-list">
          <li><strong>Prevents Race Conditions:</strong> Stops simultaneous writes to <span class="edu-inline-code">buffer</span> and <span class="edu-inline-code">producedCount</span> / <span class="edu-inline-code">consumedCount</span>.</li>
          <li><strong>Protects Shared Resources:</strong> Guarantees <span class="edu-inline-code">Produced = Consumed + Remaining</span> holds across every atomic snapshot.</li>
          <li><strong>Avoids Busy-Waiting &amp; Deadlock:</strong> Ordering semaphore acquisition before mutex acquisition lets waiting threads sleep without locking out the partner thread.</li>
        </ul>
      </div>

      <div class="edu-block">
        <div class="edu-block-title">Producer–Consumer Synchronization Workflow</div>
        <div class="workflow-diagram">
          <div class="workflow-node producer">
            <span class="workflow-node-title">Producer</span>
            <span class="workflow-node-sub">Producer.run() → produce(i)</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node sync">
            <span class="workflow-node-title">Check available buffer space</span>
            <span class="workflow-node-sub">empty.tryAcquire(500ms)</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node sync">
            <span class="workflow-node-title">Synchronization</span>
            <span class="workflow-node-sub">mutex.lock() → enter critical section</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node producer">
            <span class="workflow-node-title">Insert item</span>
            <span class="workflow-node-sub">buffer.add(item) → mutex.unlock() → full.release()</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node consumer">
            <span class="workflow-node-title">Consumer</span>
            <span class="workflow-node-sub">Consumer.run() → consume()</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node sync">
            <span class="workflow-node-title">Check available items</span>
            <span class="workflow-node-sub">full.tryAcquire(500ms)</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node sync">
            <span class="workflow-node-title">Synchronization</span>
            <span class="workflow-node-sub">mutex.lock() → enter critical section</span>
          </div>
          <div class="workflow-arrow">↓</div>
          <div class="workflow-node consumer">
            <span class="workflow-node-title">Remove item</span>
            <span class="workflow-node-sub">buffer.remove() → mutex.unlock() → empty.release()</span>
          </div>
        </div>
      </div>

      <div class="callout-box implementation">
        <div class="callout-title">Runtime Thread Lifecycle Coordination</div>
        <div>
          In addition to <span class="edu-inline-code">SharedBuffer</span>'s semaphores and <span class="edu-inline-code">ReentrantLock</span>,
          <span class="edu-inline-code">SimulationManager</span> runs a <span class="edu-inline-code">ControlThread</span> reading commands (<span class="edu-inline-code">P</span>, <span class="edu-inline-code">R</span>, <span class="edu-inline-code">S</span>) and signaling <span class="edu-inline-code">PauseController</span>'s Java monitor (<span class="edu-inline-code">wait()</span>/<span class="edu-inline-code">notifyAll()</span>).
        </div>
      </div>
    `;
  }

  updateLiveBindings(statusData) {
    const capacity = statusData?.bufferCapacity ?? 5;
    const contents = statusData?.bufferContents ?? [];
    const rawEmpty = statusData?.rawEmptyPermits ?? capacity;
    const rawFull = statusData?.rawFullPermits ?? 0;
    const logEmpty = statusData?.logicalEmptySlots ?? (capacity - contents.length);
    const logFull = statusData?.logicalFullSlots ?? contents.length;
    const simStatus = statusData?.status ?? 'UNSTARTED';
    const prodAlive = Boolean(statusData?.producerAlive);
    const consAlive = Boolean(statusData?.consumerAlive);

    // Semaphore topic bindings
    const semEmptyEl = document.getElementById('expLiveEmptyPermits');
    const semFullEl = document.getElementById('expLiveFullPermits');
    const semCapEl = document.getElementById('expLiveCapacitySem');
    if (semEmptyEl) semEmptyEl.textContent = rawEmpty;
    if (semFullEl) semFullEl.textContent = rawFull;
    if (semCapEl) semCapEl.textContent = capacity;

    // Buffer Management topic bindings (5-slot visual diagram)
    const stripEl = document.getElementById('expFiveSlotStrip');
    const noteEl = document.getElementById('expBufferLiveNote');
    const logFullEl = document.getElementById('expLiveLogFull');
    const logEmptyEl = document.getElementById('expLiveLogEmpty');
    const capBufEl = document.getElementById('expLiveCapBuf');

    if (logFullEl) logFullEl.textContent = logFull;
    if (logEmptyEl) logEmptyEl.textContent = logEmpty;
    if (capBufEl) capBufEl.textContent = capacity;

    if (noteEl) {
      if (capacity === 5) {
        noteEl.textContent = 'Live 5-slot buffer view synced with SharedBuffer.getSnapshot() (capacity = 5):';
      } else if (capacity > 5) {
        noteEl.textContent = `Showing first 5 slots (#0–#4) of configured capacity ${capacity} (see left panel for all ${capacity} slots):`;
      } else {
        noteEl.textContent = `5-slot conceptual frame with configured capacity ${capacity} (slots #${capacity}–#4 inactive):`;
      }
    }

    if (stripEl) {
      stripEl.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const slot = document.createElement('div');
        if (i >= capacity) {
          slot.className = 'edu-buffer-slot inactive';
          slot.innerHTML = `
            <span class="edu-slot-idx">Slot ${i}</span>
            <span class="edu-slot-val">N/A</span>
          `;
        } else if (i < contents.length) {
          slot.className = 'edu-buffer-slot occupied';
          slot.innerHTML = `
            <span class="edu-slot-idx">Slot ${i}</span>
            <span class="edu-slot-val">Item ${contents[i]}</span>
          `;
        } else {
          slot.className = 'edu-buffer-slot empty';
          slot.innerHTML = `
            <span class="edu-slot-idx">Slot ${i}</span>
            <span class="edu-slot-val">EMPTY</span>
          `;
        }
        stripEl.appendChild(slot);
      }
    }

    // Synchronization topic bindings
    const simStatusEl = document.getElementById('expLiveSimStatus');
    const prodAliveEl = document.getElementById('expLiveProdAlive');
    const consAliveEl = document.getElementById('expLiveConsAlive');
    if (simStatusEl) simStatusEl.textContent = simStatus;
    if (prodAliveEl) prodAliveEl.textContent = prodAlive ? 'ALIVE' : 'NOT ALIVE';
    if (consAliveEl) consAliveEl.textContent = consAlive ? 'ALIVE' : 'NOT ALIVE';
  }
}
