/**
 * MedNex Verified Khulna Doctors & BMDC Registry Service (FR-13, FR-14, UC-14)
 */

import { http, buildQueryString } from './api.js';

export const doctorService = {
  async listDoctors({ specialty, area, max_fee, search, verified } = {}) {
    const qs = buildQueryString({ specialty, area, max_fee, search, verified });
    return await http.get(`/api/doctors${qs}`);
  },

  async getSpecialties() {
    return await http.get('/api/doctors/specialties');
  },

  async getAreas() {
    return await http.get('/api/doctors/areas');
  },

  async getDoctorById(id) {
    return await http.get(`/api/doctors/${encodeURIComponent(id)}`);
  },

  /**
   * Admin-only: Register new verified BMDC physician
   */
  async createDoctor(doctorPayload) {
    return await http.post('/api/doctors', doctorPayload);
  },

  /**
   * Admin-only: Toggle or confirm BMDC verification audit status
   */
  async verifyDoctor(id, verified = true) {
    return await http.patch(`/api/doctors/${encodeURIComponent(id)}/verify`, { verified });
  },
};
