/**
 * MedNex Khulna Hospitals & 24/7 Emergency Departments Service (FR-28)
 */

import { http, buildQueryString } from './api.js';

export const hospitalService = {
  async listHospitals({ area, has_icu, has_emergency_ward, type, search } = {}) {
    const qs = buildQueryString({ area, has_icu, has_emergency_ward, type, search });
    return await http.get(`/api/hospitals${qs}`);
  },

  async listEmergencyHospitals() {
    return await http.get('/api/hospitals/emergency');
  },

  async getHospitalById(id) {
    return await http.get(`/api/hospitals/${encodeURIComponent(id)}`);
  },
};
