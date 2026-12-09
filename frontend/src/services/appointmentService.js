/**
 * MedNex Chamber Serial Appointment Booking Service (FR-16, FR-17, FR-18, UC-12)
 */

import { http, buildQueryString } from './api.js';

export const appointmentService = {
  async bookAppointment(payload) {
    return await http.post('/api/appointments', payload);
  },

  async getMyAppointments(status) {
    const qs = buildQueryString({ status });
    return await http.get(`/api/appointments/my${qs}`);
  },

  async getDoctorQueue(doctorId, date) {
    const qs = buildQueryString({ date });
    return await http.get(`/api/appointments/doctor/${encodeURIComponent(doctorId)}${qs}`);
  },

  async getAppointmentById(id) {
    return await http.get(`/api/appointments/${encodeURIComponent(id)}`);
  },

  async cancelAppointment(id) {
    return await http.delete(`/api/appointments/${encodeURIComponent(id)}`);
  },
};
