/**
 * Main Application Coordinator
 */

import { api } from './api.js';
import { store } from './state.js';
import { ControlsView } from './components/controlsView.js';
import { BufferView } from './components/bufferView.js';
import { MetricsView } from './components/metricsView.js';
import { LogView } from './components/logView.js';
import { ExplorerView } from './components/explorerView.js';

class App {
  constructor() {
    this.connectionBadge = document.getElementById('connectionBadge');
    this.connectionText = document.getElementById('connectionText');
    this.statusBadge = document.getElementById('simulationStatusBadge');

    this.bufferView = new BufferView(document.getElementById('bufferCard'));
    this.metricsView = new MetricsView(document.getElementById('metricsCard'));
    this.logView = new LogView(document.getElementById('terminalCard'));
    this.controlsView = new ControlsView(document.getElementById('controlsCard'), () => this.pollOnce());
    this.explorerView = new ExplorerView(document.getElementById('explorerPanel'));

    this.isPolling = false;
    this.pollTimer = null;
    this.pollIntervalMs = 500;
  }

  init() {
    // Subscribe views to state store updates
    store.subscribe((state) => this.onStateChange(state));

    // Render initial views
    this.bufferView.renderEmpty();
    this.metricsView.resetMetrics();
    this.controlsView.updateButtonStates(store.getState());
    this.explorerView.render(null);

    // Start non-overlapping polling loop
    this.startPolling();
  }

  onStateChange(state) {
    // 1. Connection status
    if (this.connectionBadge && this.connectionText) {
      if (state.connected) {
        this.connectionBadge.className = 'connection-badge online';
        this.connectionText.textContent = 'ONLINE';
      } else {
        this.connectionBadge.className = 'connection-badge';
        this.connectionText.textContent = 'DISCONNECTED';
      }
    }

    // 2. Simulation status badge
    if (this.statusBadge) {
      const status = state.status || 'UNSTARTED';
      this.statusBadge.className = `status-badge ${status.toLowerCase()}`;
      this.statusBadge.textContent = status;
    }

    // 3. Child views
    this.controlsView.updateButtonStates(state);
    this.bufferView.render(state.statusData);
    this.metricsView.render(state.statusData);
    this.logView.render(state.logs);
    this.explorerView.render(state.statusData);
  }

  async pollOnce() {
    try {
      const [statusData, logsData] = await Promise.all([
        api.getStatus(),
        api.getLogs(),
      ]);

      store.setStatusData(statusData);
      if (logsData && Array.isArray(logsData.logs)) {
        store.setLogs(logsData.logs);
      }
    } catch (err) {
      console.warn('Poll error:', err.message);
      store.setConnection(false);
    }
  }

  startPolling() {
    const loop = async () => {
      await this.pollOnce();
      this.pollTimer = setTimeout(loop, this.pollIntervalMs);
    };

    loop();
  }

  stopPolling() {
    if (this.pollTimer) {
      clearTimeout(this.pollTimer);
      this.pollTimer = null;
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
