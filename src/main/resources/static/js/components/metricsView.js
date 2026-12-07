/**
 * Metrics and Thread Monitor View Component
 */

export class MetricsView {
  constructor(containerElement) {
    this.container = containerElement;
    this.producedCountEl = document.getElementById('metricProduced');
    this.consumedCountEl = document.getElementById('metricConsumed');
    this.remainingItemsEl = document.getElementById('metricRemaining');
    this.notYetConsumedEl = document.getElementById('metricNotYetConsumed');

    this.invariant1Badge = document.getElementById('invariant1Badge');
    this.invariant1Detail = document.getElementById('invariant1Detail');
    this.invariant2Badge = document.getElementById('invariant2Badge');
    this.invariant2Detail = document.getElementById('invariant2Detail');

    this.producerStatusEl = document.getElementById('producerStatusText');
    this.consumerStatusEl = document.getElementById('consumerStatusText');
  }

  render(statusData) {
    if (!statusData) {
      this.resetMetrics();
      return;
    }

    const produced = statusData.producedCount || 0;
    const consumed = statusData.consumedCount || 0;
    const remaining = (statusData.bufferContents ? statusData.bufferContents.length : statusData.remainingItems) || 0;
    const totalItems = (statusData.totalItems && statusData.totalItems > 0)
      ? statusData.totalItems
      : parseInt(document.getElementById('inputTotalItems')?.value || '20', 10);
    const notYetConsumed = Math.max(0, totalItems - consumed);

    const capacity = statusData.bufferCapacity || 5;
    const emptySlots = statusData.logicalEmptySlots ?? (capacity - remaining);
    const fullSlots = statusData.logicalFullSlots ?? remaining;

    // Counters
    if (this.producedCountEl) this.producedCountEl.textContent = produced;
    if (this.consumedCountEl) this.consumedCountEl.textContent = consumed;
    if (this.remainingItemsEl) this.remainingItemsEl.textContent = remaining;
    if (this.notYetConsumedEl) this.notYetConsumedEl.textContent = notYetConsumed;

    // Invariant 1: produced == consumed + remaining
    const inv1Valid = produced === (consumed + remaining);
    if (this.invariant1Badge) {
      this.invariant1Badge.className = `invariant-badge ${inv1Valid ? 'pass' : 'fail'}`;
      this.invariant1Badge.innerHTML = inv1Valid ? '✓ VERIFIED' : '✗ VIOLATION';
    }
    if (this.invariant1Detail) {
      this.invariant1Detail.textContent = `${produced} = ${consumed} + ${remaining}`;
    }

    // Invariant 2: emptySlots + fullSlots == capacity
    const inv2Valid = (emptySlots + fullSlots) === capacity;
    if (this.invariant2Badge) {
      this.invariant2Badge.className = `invariant-badge ${inv2Valid ? 'pass' : 'fail'}`;
      this.invariant2Badge.innerHTML = inv2Valid ? '✓ VERIFIED' : '✗ VIOLATION';
    }
    if (this.invariant2Detail) {
      this.invariant2Detail.textContent = `${emptySlots} + ${fullSlots} = ${capacity}`;
    }

    // Threads Status (Displaying Thread Liveness only)
    const pAlive = Boolean(statusData.producerAlive);
    const cAlive = Boolean(statusData.consumerAlive);

    if (this.producerStatusEl) {
      this.producerStatusEl.className = `thread-status-text ${pAlive ? 'alive' : 'terminated'}`;
      this.producerStatusEl.textContent = pAlive ? 'ALIVE' : 'NOT ALIVE';
    }

    if (this.consumerStatusEl) {
      this.consumerStatusEl.className = `thread-status-text ${cAlive ? 'alive' : 'terminated'}`;
      this.consumerStatusEl.textContent = cAlive ? 'ALIVE' : 'NOT ALIVE';
    }
  }

  resetMetrics() {
    if (this.producedCountEl) this.producedCountEl.textContent = '0';
    if (this.consumedCountEl) this.consumedCountEl.textContent = '0';
    if (this.remainingItemsEl) this.remainingItemsEl.textContent = '0';
    if (this.notYetConsumedEl) this.notYetConsumedEl.textContent = '0';
    if (this.invariant1Badge) {
      this.invariant1Badge.className = 'invariant-badge pass';
      this.invariant1Badge.innerHTML = '✓ VERIFIED';
    }
    if (this.invariant1Detail) this.invariant1Detail.textContent = '0 = 0 + 0';
    if (this.invariant2Badge) {
      this.invariant2Badge.className = 'invariant-badge pass';
      this.invariant2Badge.innerHTML = '✓ VERIFIED';
    }
    if (this.invariant2Detail) this.invariant2Detail.textContent = '5 + 0 = 5';
    if (this.producerStatusEl) {
      this.producerStatusEl.className = 'thread-status-text terminated';
      this.producerStatusEl.textContent = 'NOT ALIVE';
    }
    if (this.consumerStatusEl) {
      this.consumerStatusEl.className = 'thread-status-text terminated';
      this.consumerStatusEl.textContent = 'NOT ALIVE';
    }
  }
}
