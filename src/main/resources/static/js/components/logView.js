/**
 * Activity Logs Console View Component
 */

export class LogView {
  constructor(containerElement) {
    this.container = containerElement;
    this.windowEl = document.getElementById('terminalWindow');
    this.countBadge = document.getElementById('logCountBadge');
    this.btnClear = document.getElementById('btnClearLogs');
    this.autoScrollCheckbox = document.getElementById('checkboxAutoScroll');

    this.isAutoScrollEnabled = true;
    this.isCleared = false;
    this.clearedTimestamp = null;

    this.bindEvents();
  }

  bindEvents() {
    if (this.autoScrollCheckbox) {
      this.autoScrollCheckbox.addEventListener('change', (e) => {
        this.isAutoScrollEnabled = e.target.checked;
      });
    }

    if (this.btnClear) {
      this.btnClear.addEventListener('click', () => {
        this.isCleared = true;
        this.clearedTimestamp = new Date().toISOString();
        this.windowEl.innerHTML = '<div class="log-empty-state">Display cleared (backend logs preserved in buffer). Waiting for new activity...</div>';
        if (this.countBadge) this.countBadge.textContent = '0 entries (view cleared)';
      });
    }
  }

  formatTimestamp(isoString) {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toTimeString().split(' ')[0] + '.' + String(d.getMilliseconds()).padStart(3, '0');
    } catch {
      return isoString;
    }
  }

  highlightMessage(msg) {
    if (!msg) return '';
    let escaped = msg
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    escaped = escaped.replace(/(PRODUCER:)/g, '<span class="highlight-producer">$1</span>');
    escaped = escaped.replace(/(CONSUMER:)/g, '<span class="highlight-consumer">$1</span>');
    escaped = escaped.replace(/(Buffer: \[.*?\])/g, '<span class="highlight-buffer">$1</span>');

    return escaped;
  }

  render(logs) {
    if (!this.windowEl) return;

    let entries = logs || [];

    if (this.isCleared && this.clearedTimestamp) {
      entries = entries.filter((log) => log.timestamp > this.clearedTimestamp);
    }

    if (entries.length === 0) {
      if (this.isCleared) {
        this.windowEl.innerHTML = '<div class="log-empty-state">Display cleared (backend logs preserved in buffer). Waiting for new activity...</div>';
        if (this.countBadge) this.countBadge.textContent = '0 entries (view cleared)';
      } else {
        this.windowEl.innerHTML = '<div class="log-empty-state">No simulation events recorded yet. Click "Start Simulation" to begin.</div>';
        if (this.countBadge) this.countBadge.textContent = '0 entries';
      }
      return;
    }

    if (this.countBadge) {
      this.countBadge.textContent = `${entries.length} entries`;
    }

    this.windowEl.innerHTML = '';
    for (const log of entries) {
      const row = document.createElement('div');
      row.className = 'log-entry';

      const timeFormatted = this.formatTimestamp(log.timestamp);
      const level = log.level || 'INFO';
      const highlightedText = this.highlightMessage(log.message);

      row.innerHTML = `
        <span class="log-time">[${timeFormatted}]</span>
        <span class="log-level ${level}">${level}</span>
        <span class="log-msg">${highlightedText}</span>
      `;

      this.windowEl.appendChild(row);
    }

    if (this.isAutoScrollEnabled) {
      this.windowEl.scrollTop = this.windowEl.scrollHeight;
    }
  }
}
