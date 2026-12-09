/**
 * MedNex Authentication API Service
 * Handles user registration, login, role-based demo login, profile fetch/update, and JWT logout.
 */

import { http } from './api.js';
import { storage, STORAGE_KEYS } from './storage.js';

export const authService = {
  /**
   * Register a new patient account (FR-01, FR-02)
   */
  async register(userData) {
    const result = await http.post('/api/auth/register', userData);
    if (result.success && result.data?.token) {
      storage.setItem(STORAGE_KEYS.AUTH_TOKEN, result.data.token);
      storage.setItem(STORAGE_KEYS.AUTH_USER, result.data.user);
    }
    return result;
  },

  /**
   * Log in an existing user (FR-03)
   */
  async login(credentials) {
    const result = await http.post('/api/auth/login', credentials);
    if (result.success && result.data?.token) {
      storage.setItem(STORAGE_KEYS.AUTH_TOKEN, result.data.token);
      storage.setItem(STORAGE_KEYS.AUTH_USER, result.data.user);
    }
    return result;
  },

  /**
   * 1-Click Demo Login supporting patient | doctor | admin roles
   */
  async demoLogin(role = 'patient') {
    const result = await http.post('/api/auth/demo-login', { role });
    if (result.success && result.data?.token) {
      storage.setItem(STORAGE_KEYS.AUTH_TOKEN, result.data.token);
      storage.setItem(STORAGE_KEYS.AUTH_USER, result.data.user);
    }
    return result;
  },

  /**
   * Fetch current authenticated user profile (FR-06)
   */
  async getProfile() {
    const result = await http.get('/api/auth/profile');
    if (result.success && result.data?.user) {
      storage.setItem(STORAGE_KEYS.AUTH_USER, result.data.user);
    }
    return result;
  },

  /**
   * Update current authenticated user profile (FR-06)
   */
  async updateProfile(profileData) {
    const result = await http.put('/api/auth/profile', profileData);
    if (result.success && result.data?.user) {
      storage.setItem(STORAGE_KEYS.AUTH_USER, result.data.user);
    }
    return result;
  },

  /**
   * Log out active session and revoke JWT token on backend (FR-04)
   */
  async logout() {
    try {
      if (storage.getItem(STORAGE_KEYS.AUTH_TOKEN)) {
        await http.post('/api/auth/logout', {});
      }
    } catch (e) {
      // Ignore network errors during logout cleanup
    } finally {
      storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      storage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
    return { success: true };
  },

  getCachedUser() {
    return storage.getItem(STORAGE_KEYS.AUTH_USER);
  },

  getToken() {
    return storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },
};
