/**
 * API Client for Smart Production Simulator Backend
 */

const API_BASE = '/api/simulation';

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  const defaultHeaders = {
    'Accept': 'application/json',
  };

  if (options.body) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = data && data.message ? data.message : `HTTP ${response.status}: ${response.statusText}`;
      const err = new Error(errorMsg);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out while connecting to the simulator backend.');
    }
    throw err;
  }
}

export const api = {
  getStatus() {
    return request('/status');
  },

  getLogs() {
    return request('/logs');
  },

  start(capacity, totalItems) {
    return request('/start', {
      method: 'POST',
      body: JSON.stringify({ capacity, totalItems }),
    });
  },

  pause() {
    return request('/pause', {
      method: 'POST',
    });
  },

  resume() {
    return request('/resume', {
      method: 'POST',
    });
  },

  stop() {
    return request('/stop', {
      method: 'POST',
    });
  },

  reset() {
    return request('/reset', {
      method: 'POST',
    });
  },
};
