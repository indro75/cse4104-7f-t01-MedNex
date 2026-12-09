/**
 * MedNex Bangladeshi Pharmaceutical Catalog & Drug Interaction Service (FR-32 to FR-36)
 */

import { http, buildQueryString } from './api.js';

export const medicineService = {
  async searchMedicines({ q, manufacturer, therapeutic_class } = {}) {
    const qs = buildQueryString({ q, manufacturer, therapeutic_class });
    return await http.get(`/api/medicines/search${qs}`);
  },

  async getMedicineById(id) {
    return await http.get(`/api/medicines/${encodeURIComponent(id)}`);
  },

  async checkInteraction(drug1, drug2) {
    return await http.post('/api/medicines/interact', { drug1, drug2 });
  },
};
