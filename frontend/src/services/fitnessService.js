/**
 * MedNex Fitness, BMI & Longitudinal Vitals Service (FR-37 to FR-40)
 */

import { http } from './api.js';

export const fitnessService = {
  async calculateAndLogBmi(payload) {
    return await http.post('/api/fitness/bmi', payload);
  },

  async getBmiHistory() {
    return await http.get('/api/fitness/bmi-history');
  },
};
