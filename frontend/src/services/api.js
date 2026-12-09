/**
 * MedNex Centralized API Client Service
 * Automatically attaches JWT authentication headers, handles 401 session invalidation,
 * and provides graceful offline degradation (NFR-16).
 */

import { storage, STORAGE_KEYS } from './storage.js';

const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '/api';

/**
 * Notify AuthContext when an authenticated request receives 401 Unauthorized
 */
function notifyUnauthorized(endpoint, status, data) {
  if (typeof window === 'undefined') return;
  // Do not trigger global logout event on login/register endpoints
  if (endpoint.includes('/auth/login') || endpoint.includes('/auth/register')) return;
  const hasToken = Boolean(storage.getItem(STORAGE_KEYS.AUTH_TOKEN));
  if (status === 401 && hasToken) {
    window.dispatchEvent(
      new CustomEvent('mednex:unauthorized', {
        detail: {
          endpoint,
          message: data?.message || 'Your session has expired or was invalidated. Please sign in again.',
        },
      })
    );
  }
}

/**
 * Normalize API endpoint path
 */
function resolveApiUrl(endpoint) {
  if (endpoint.startsWith('http')) return endpoint;
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (API_BASE_URL.endsWith('/api') && cleanEndpoint.startsWith('/api')) {
    // Support Vite dev proxy (/api -> http://localhost:5000/api) OR full VITE_API_BASE_URL
    if (API_BASE_URL === '/api') {
      return cleanEndpoint;
    }
    return `${API_BASE_URL.replace(/\/api$/, '')}${cleanEndpoint}`;
  }
  return `${API_BASE_URL}${cleanEndpoint}`;
}

/**
 * Build query string from plain params object, ignoring empty/null/undefined values
 */
export function buildQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      searchParams.append(key, String(val));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
}

/**
 * Generic request helper with automatic JWT injection, timeout, and standardized error handling
 */
export async function apiRequest(endpoint, options = {}) {
  const url = resolveApiUrl(endpoint);
  const token = storage.getItem(STORAGE_KEYS.AUTH_TOKEN);

  const defaultHeaders = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const config = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs || 8000);

  try {
    const response = await fetch(url, {
      ...config,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      notifyUnauthorized(endpoint, response.status, data);
      const errorMsg =
        data?.message ||
        data?.error ||
        (Array.isArray(data?.errors) ? data.errors.join(' ') : `HTTP Error ${response.status}`);
      return {
        success: false,
        status: response.status,
        error: errorMsg,
        errors: Array.isArray(data?.errors) ? data.errors : null,
        data,
      };
    }

    return {
      success: true,
      status: response.status,
      data,
    };
  } catch (error) {
    clearTimeout(timeoutId);
    return {
      success: false,
      status: 0,
      error: error.name === 'AbortError' ? 'Request timed out' : error.message || 'Network error',
      isOffline: true,
    };
  }
}

/**
 * Convenience HTTP method wrappers
 */
export const http = {
  get: (endpoint, options) => apiRequest(endpoint, { method: 'GET', ...options }),
  post: (endpoint, body, options) =>
    apiRequest(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
  put: (endpoint, body, options) =>
    apiRequest(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
  patch: (endpoint, body, options) =>
    apiRequest(endpoint, { method: 'PATCH', body: JSON.stringify(body), ...options }),
  delete: (endpoint, options) => apiRequest(endpoint, { method: 'DELETE', ...options }),
};

/**
 * Checks backend health diagnostics (/api/health)
 * Supports graceful fallback if the backend service is not running.
 */
export async function checkBackendHealth() {
  const result = await apiRequest('/api/health');
  if (result.success && result.data) {
    return {
      healthy: true,
      status: result.data.status || 'healthy',
      timestamp: result.data.timestamp || new Date().toISOString(),
      service: result.data.platform || 'MedNex Backend',
      services: result.data.services || {},
      databaseDetails: result.data.databaseDetails || {},
      disclaimer: result.data.disclaimer,
      uptimeSeconds: result.data.uptimeSeconds,
    };
  }
  return {
    healthy: false,
    status: 'Standby / Offline Mode',
    error: result.error || 'Backend unreachable on port 5000',
  };
}
