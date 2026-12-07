/**
 * Simulation Controls View Component
 */

import { api } from '../api.js';
import { store } from '../state.js';

export class ControlsView {
  constructor(containerElement, onActionTriggered) {
    this.container = containerElement;
    this.onActionTriggered = onActionTriggered;

    this.capacityInput = document.getElementById('inputCapacity');
    this.totalItemsInput = document.getElementById('inputTotalItems');

    this.btnStart = document.getElementById('btnStart');
    this.btnPause = document.getElementById('btnPause');
    this.btnResume = document.getElementById('btnResume');
    this.btnStop = document.getElementById('btnStop');
    this.btnReset = document.getElementById('btnReset');

    this.errorMessageEl = document.getElementById('controlsErrorMessage');

    this.bindEvents();
  }

  bindEvents() {
    this.btnStart.addEventListener('click', () => this.handleStart());
    this.btnPause.addEventListener('click', () => this.handlePause());
    this.btnResume.addEventListener('click', () => this.handleResume());
    this.btnStop.addEventListener('click', () => this.handleStop());
    this.btnReset.addEventListener('click', () => this.handleReset());
  }

  showError(msg) {
    if (this.errorMessageEl) {
      if (msg) {
        this.errorMessageEl.textContent = msg;
        this.errorMessageEl.style.display = 'block';
      } else {
        this.errorMessageEl.textContent = '';
        this.errorMessageEl.style.display = 'none';
      }
    }
  }

  async executeAction(actionFn) {
    this.showError(null);
    store.setActionPending(true);
    this.updateButtonStates(store.getState());

    try {
      await actionFn();
      if (this.onActionTriggered) {
        await this.onActionTriggered();
      }
    } catch (err) {
      console.error('Action failed:', err);
      this.showError(err.message || 'Operation failed. Please try again.');
    } finally {
      store.setActionPending(false);
      this.updateButtonStates(store.getState());
    }
  }

  handleStart() {
    const capacity = parseInt(this.capacityInput.value, 10);
    const totalItems = parseInt(this.totalItemsInput.value, 10);

    if (isNaN(capacity) || capacity < 1) {
      this.showError('Capacity must be a positive integer (minimum 1).');
      return;
    }
    if (isNaN(totalItems) || totalItems < 1) {
      this.showError('Total items must be a positive integer (minimum 1).');
      return;
    }

    this.executeAction(() => api.start(capacity, totalItems));
  }

  handlePause() {
    this.executeAction(() => api.pause());
  }

  handleResume() {
    this.executeAction(() => api.resume());
  }

  handleStop() {
    this.executeAction(() => api.stop());
  }

  handleReset() {
    this.executeAction(() => api.reset());
  }

  updateButtonStates(state) {
    const { status, isActionPending } = state;

    if (isActionPending) {
      this.btnStart.disabled = true;
      this.btnPause.disabled = true;
      this.btnResume.disabled = true;
      this.btnStop.disabled = true;
      this.btnReset.disabled = true;
      this.capacityInput.disabled = true;
      this.totalItemsInput.disabled = true;
      return;
    }

    switch (status) {
      case 'RUNNING':
        this.btnStart.disabled = true;
        this.btnPause.disabled = false;
        this.btnResume.disabled = true;
        this.btnStop.disabled = false;
        this.btnReset.disabled = true;
        this.capacityInput.disabled = true;
        this.totalItemsInput.disabled = true;
        break;

      case 'PAUSED':
        this.btnStart.disabled = true;
        this.btnPause.disabled = true;
        this.btnResume.disabled = false;
        this.btnStop.disabled = false;
        this.btnReset.disabled = true;
        this.capacityInput.disabled = true;
        this.totalItemsInput.disabled = true;
        break;

      case 'STOPPED':
      case 'COMPLETED':
        this.btnStart.disabled = true;
        this.btnPause.disabled = true;
        this.btnResume.disabled = true;
        this.btnStop.disabled = true;
        this.btnReset.disabled = false;
        this.capacityInput.disabled = true;
        this.totalItemsInput.disabled = true;
        break;

      case 'UNSTARTED':
      default:
        this.btnStart.disabled = false;
        this.btnPause.disabled = true;
        this.btnResume.disabled = true;
        this.btnStop.disabled = true;
        this.btnReset.disabled = true;
        this.capacityInput.disabled = false;
        this.totalItemsInput.disabled = false;
        break;
    }
  }
}
