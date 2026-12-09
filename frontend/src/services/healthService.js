/**
 * MedNex System Health & Registry Diagnostics Service
 */

import { http } from './api.js';

export const healthService = {
  async getSystemHealth() {
    return await http.get('/api/health');
  },

  async getDbHealth() {
    return await http.get('/api/health/db');
  },

  async getSeedStatus() {
    return await http.get('/api/health/seed-status');
  },

  async getRootInfo() {
    return await http.get('/');
  },
};
