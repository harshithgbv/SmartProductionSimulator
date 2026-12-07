/**
 * Central State Store for Smart Production Simulator
 */

class SimulationStore {
  constructor() {
    this.state = {
      connected: false,
      status: 'UNSTARTED',
      statusData: null,
      logs: [],
      isActionPending: false,
      autoScroll: true,
      lastError: null,
    };
    this.listeners = new Set();
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.state);
      } catch (err) {
        console.error('State listener error:', err);
      }
    }
  }

  setConnection(isConnected) {
    if (this.state.connected !== isConnected) {
      this.state.connected = isConnected;
      this.notify();
    }
  }

  setStatusData(data) {
    this.state.connected = true;
    this.state.statusData = data;
    this.state.status = data.status || 'UNSTARTED';
    this.state.lastError = null;
    this.notify();
  }

  setLogs(logs) {
    this.state.logs = logs || [];
    this.notify();
  }

  setActionPending(pending) {
    this.state.isActionPending = pending;
    this.notify();
  }

  setAutoScroll(enabled) {
    this.state.autoScroll = enabled;
  }

  setError(errorMsg) {
    this.state.lastError = errorMsg;
    this.notify();
  }

  getState() {
    return this.state;
  }
}

export const store = new SimulationStore();
