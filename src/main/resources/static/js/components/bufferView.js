/**
 * Bounded-Buffer Visualizer Component
 */

export class BufferView {
  constructor(containerElement) {
    this.container = containerElement;
    this.slotsGrid = containerElement.querySelector('#bufferSlotsGrid');
    this.progressFill = containerElement.querySelector('#bufferProgressFill');
    this.occupancyText = containerElement.querySelector('#bufferOccupancyText');
    this.logicalEmptyEl = containerElement.querySelector('#logicalEmptySlots');
    this.logicalFullEl = containerElement.querySelector('#logicalFullSlots');
    this.rawEmptyEl = containerElement.querySelector('#rawEmptyPermits');
    this.rawFullEl = containerElement.querySelector('#rawFullPermits');
  }

  render(statusData) {
    if (!statusData) {
      this.renderEmpty();
      return;
    }

    const capacity = statusData.bufferCapacity || 5;
    const contents = statusData.bufferContents || [];
    const occupiedCount = contents.length;
    const percent = Math.min(100, Math.round((occupiedCount / capacity) * 100));

    // Update Progress bar & Occupancy
    if (this.progressFill) {
      this.progressFill.style.width = `${percent}%`;
    }
    if (this.occupancyText) {
      this.occupancyText.textContent = `${occupiedCount} / ${capacity} items (${percent}% full)`;
    }

    // Render Slots Grid
    if (this.slotsGrid) {
      this.slotsGrid.innerHTML = '';
      for (let i = 0; i < capacity; i++) {
        const slotEl = document.createElement('div');
        if (i < occupiedCount) {
          const itemVal = contents[i];
          slotEl.className = 'buffer-slot occupied';
          slotEl.innerHTML = `
            <span class="slot-index-badge">#${i}</span>
            <span class="item-icon">📦</span>
            <span class="item-label">Item ${itemVal}</span>
          `;
        } else {
          slotEl.className = 'buffer-slot empty';
          slotEl.innerHTML = `
            <span class="slot-index">#${i}</span>
            <span class="slot-status-label">Empty</span>
          `;
        }
        this.slotsGrid.appendChild(slotEl);
      }
    }

    // Update Logical Slots vs Raw Permits
    if (this.logicalEmptyEl) {
      this.logicalEmptyEl.textContent = statusData.logicalEmptySlots ?? (capacity - occupiedCount);
    }
    if (this.logicalFullEl) {
      this.logicalFullEl.textContent = statusData.logicalFullSlots ?? occupiedCount;
    }
    if (this.rawEmptyEl) {
      this.rawEmptyEl.textContent = statusData.rawEmptyPermits ?? '-';
    }
    if (this.rawFullEl) {
      this.rawFullEl.textContent = statusData.rawFullPermits ?? '-';
    }
  }

  renderEmpty() {
    if (this.progressFill) this.progressFill.style.width = '0%';
    if (this.occupancyText) this.occupancyText.textContent = '0 / 5 items (0% full)';
    if (this.slotsGrid) {
      this.slotsGrid.innerHTML = '';
      for (let i = 0; i < 5; i++) {
        const slotEl = document.createElement('div');
        slotEl.className = 'buffer-slot empty';
        slotEl.innerHTML = `
          <span class="slot-index">#${i}</span>
          <span class="slot-status-label">Empty</span>
        `;
        this.slotsGrid.appendChild(slotEl);
      }
    }
    if (this.logicalEmptyEl) this.logicalEmptyEl.textContent = '5';
    if (this.logicalFullEl) this.logicalFullEl.textContent = '0';
    if (this.rawEmptyEl) this.rawEmptyEl.textContent = '5';
    if (this.rawFullEl) this.rawFullEl.textContent = '0';
  }
}
