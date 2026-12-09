/**
 * MedNex 24/7 Khulna Emergency Ambulance Fleet Service (FR-25, FR-26)
 */

import { http, buildQueryString } from './api.js';

export const ambulanceService = {
  async listAmbulances({ type, has_oxygen, has_ventilator, available_24_7, area, search } = {}) {
    const qs = buildQueryString({
      type,
      has_oxygen,
      has_ventilator,
      available_24_7,
      area,
      search,
    });
    return await http.get(`/api/ambulances${qs}`);
  },

  async getAmbulanceById(id) {
    return await http.get(`/api/ambulances/${encodeURIComponent(id)}`);
  },
};
