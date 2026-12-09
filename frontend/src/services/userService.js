/**
 * MedNex User Profile & Chronological Health Activity Service (FR-06, FR-41)
 */

import { http, buildQueryString } from './api.js';
import { storage, STORAGE_KEYS } from './storage.js';

export const userService = {
  async getProfile() {
    const res = await http.get('/api/users/profile');
    if (res.success && res.data?.user) {
      storage.setItem(STORAGE_KEYS.AUTH_USER, res.data.user);
    }
    return res;
  },

  async updateProfile(profileData) {
    const res = await http.put('/api/users/profile', profileData);
    if (res.success && res.data?.user) {
      storage.setItem(STORAGE_KEYS.AUTH_USER, res.data.user);
    }
    return res;
  },

  async getActivities(type) {
    const qs = buildQueryString({ type });
    return await http.get(`/api/users/activities${qs}`);
  },

  async exportActivities() {
    return await http.get('/api/users/activities/export');
  },
};
