const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

const app = require('../src/app');
const AmbulanceModel = require('../src/models/ambulanceModel');
const AppointmentModel = require('../src/models/appointmentModel');
const DoctorModel = require('../src/models/doctorModel');
const UserModel = require('../src/models/userModel');
const HealthActivityModel = require('../src/models/healthActivityModel');
const { seedKhulnaMedicalData } = require('../src/database/seed');

describe('MedNex Core APIs – Ambulances & Chamber Serial Appointments', () => {
  beforeEach(async () => {
    AmbulanceModel.clearMemoryStore();
    AppointmentModel.clearMemoryStore();
    DoctorModel.clearMemoryStore();
    UserModel.clearMemoryStore();
    HealthActivityModel.clearMemoryStore();
    await seedKhulnaMedicalData({ silent: true });
  });

  describe('24/7 Ambulance Fleet Endpoints (/api/ambulances)', () => {
    test('GET /api/ambulances should list all Khulna 24/7 ambulance providers', async () => {
      const res = await request(app).get('/api/ambulances');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.count, 6);
      assert.strictEqual(res.body.national_emergency_hotline, '999');
    });

    test('GET /api/ambulances should filter by ICU type and ventilator equipment', async () => {
      const res = await request(app).get('/api/ambulances?type=ICU&has_ventilator=true');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.count, 4);
      assert.ok(res.body.ambulances.every((a) => a.has_ventilator === true));
    });

    test('GET /api/ambulances/:id should return ambulance details or 404', async () => {
      const found = await request(app).get('/api/ambulances/amb-kmch-01');
      assert.strictEqual(found.status, 200);
      assert.strictEqual(found.body.ambulance.phone, '041-761535');

      const missing = await request(app).get('/api/ambulances/amb-none');
      assert.strictEqual(missing.status, 404);
    });
  });

  describe('Chamber Serial Appointment Booking Endpoints (/api/appointments)', () => {
    test('POST /api/appointments should require authentication', async () => {
      const res = await request(app).post('/api/appointments').send({
        doctor_id: 'doc-a-48291',
        appointment_date: '2026-12-10',
        patient_name: 'Tanvir Hasan',
        patient_phone: '01711000000',
        patient_age: 34
      });
      assert.strictEqual(res.status, 401);
    });

    test('POST /api/appointments should allocate sequential serial numbers and log health activity', async () => {
      const loginRes = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
      const token = loginRes.body.token;

      // First booking for Dr. M. A. Hasan on 2026-12-10 -> Serial #1 (5:00 PM)
      const apt1 = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${token}`)
        .send({
          doctor_id: 'doc-a-48291',
          appointment_date: '2026-12-10',
          patient_name: 'Tanvir Hasan',
          patient_phone: '01711000000',
          patient_age: 34,
          symptom_summary: 'Chest tightness during evening walk'
        });

      assert.strictEqual(apt1.status, 201);
      assert.strictEqual(apt1.body.success, true);
      assert.strictEqual(apt1.body.appointment.serial_number, 1);
      assert.strictEqual(apt1.body.appointment.estimated_time, '5:00 PM');
      assert.strictEqual(apt1.body.appointment.status, 'Confirmed');

      // Second booking same doctor & date -> Serial #2 (5:15 PM)
      const apt2 = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${token}`)
        .send({
          doctor_id: 'doc-a-48291',
          appointment_date: '2026-12-10',
          patient_name: 'Karim Uddin',
          patient_phone: '01812345678',
          patient_age: 45
        });

      assert.strictEqual(apt2.status, 201);
      assert.strictEqual(apt2.body.appointment.serial_number, 2);
      assert.strictEqual(apt2.body.appointment.estimated_time, '5:15 PM');

      // Retrieve user's appointments
      const myRes = await request(app)
        .get('/api/appointments/my')
        .set('Authorization', `Bearer ${token}`);
      assert.strictEqual(myRes.status, 200);
      assert.strictEqual(myRes.body.count, 2);

      // Verify activity logged in user's health timeline
      const actRes = await request(app)
        .get('/api/users/activities?type=appointment')
        .set('Authorization', `Bearer ${token}`);
      assert.strictEqual(actRes.status, 200);
      assert.strictEqual(actRes.body.count, 2);
    });

    test('POST /api/appointments should validate inputs and check doctor existence', async () => {
      const loginRes = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
      const token = loginRes.body.token;

      const badPayload = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${token}`)
        .send({
          doctor_id: 'doc-a-48291',
          appointment_date: 'invalid-date',
          patient_age: -5
        });
      assert.strictEqual(badPayload.status, 400);
      assert.ok(badPayload.body.errors.length >= 3);

      const unknownDoc = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${token}`)
        .send({
          doctor_id: 'doc-nonexistent',
          appointment_date: '2026-12-12',
          patient_name: 'Test Patient',
          patient_phone: '01712345678',
          patient_age: 30
        });
      assert.strictEqual(unknownDoc.status, 404);
    });

    test('DELETE /api/appointments/:id should cancel own appointment and forbid cancelling others', async () => {
      const patient1Login = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
      const token1 = patient1Login.body.token;

      const patient2Reg = await request(app).post('/api/auth/register').send({
        name: 'Another Patient',
        email: 'another.patient@mednex.org',
        password: 'Password@123'
      });
      const token2 = patient2Reg.body.token;

      const booked = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${token1}`)
        .send({
          doctor_id: 'doc-a-48291',
          appointment_date: '2026-12-15',
          patient_name: 'Tanvir Hasan',
          patient_phone: '01711000000',
          patient_age: 34
        });
      const aptId = booked.body.appointment.id;

      // Patient 2 tries to cancel Patient 1's appointment -> 403 Forbidden
      const forbiddenCancel = await request(app)
        .delete(`/api/appointments/${aptId}`)
        .set('Authorization', `Bearer ${token2}`);
      assert.strictEqual(forbiddenCancel.status, 403);

      // Patient 1 cancels own appointment -> 200 OK
      const validCancel = await request(app)
        .delete(`/api/appointments/${aptId}`)
        .set('Authorization', `Bearer ${token1}`);
      assert.strictEqual(validCancel.status, 200);
      assert.strictEqual(validCancel.body.appointment.status, 'Cancelled');
    });
  });
});
