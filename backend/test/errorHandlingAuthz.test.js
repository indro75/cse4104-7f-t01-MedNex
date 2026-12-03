const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

const app = require('../src/app');
const DoctorModel = require('../src/models/doctorModel');
const UserModel = require('../src/models/userModel');
const { clearRevokedTokens } = require('../src/utils/security');
const { seedKhulnaMedicalData } = require('../src/database/seed');

describe('MedNex Backend – Role-Based Authorization, Token Revocation & Error Handling', () => {
  beforeEach(async () => {
    DoctorModel.clearMemoryStore();
    UserModel.clearMemoryStore();
    clearRevokedTokens();
    await seedKhulnaMedicalData({ silent: true });
  });

  test('Public /api/auth/register should always enforce patient role even if admin role requested', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Attempt Escalation',
      email: 'escalate@mednex.org',
      password: 'Password@123',
      role: 'admin'
    });

    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.user.role, 'patient');
  });

  test('POST /api/doctors should require admin role (403 for patients, 201 for admin)', async () => {
    const patientLogin = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
    const adminLogin = await request(app).post('/api/auth/demo-login').send({ role: 'admin' });

    const newDoctorPayload = {
      name: 'Dr. Rafiqul Islam',
      degrees: 'MBBS, FCPS (Surgery)',
      specialty: 'General Surgery',
      designation: 'Senior Consultant',
      hospital: 'Khulna Medical College Hospital (KMCH)',
      bmdc_reg_no: 'A-99001',
      experience_years: 15,
      chamber_address: 'Boyra Surgical Clinic, Khulna',
      area: 'Boyra',
      consultation_fee: 800,
      visiting_hours: '5:00 PM - 8:00 PM',
      visiting_days: 'Sat - Thu',
      phone: '+8801711998877',
      serial_phone: '+8801711998888',
      latitude: 22.845,
      longitude: 89.54
    };

    // Patient attempts admin action -> 403 Forbidden
    const forbiddenRes = await request(app)
      .post('/api/doctors')
      .set('Authorization', `Bearer ${patientLogin.body.token}`)
      .send(newDoctorPayload);
    assert.strictEqual(forbiddenRes.status, 403);
    assert.match(forbiddenRes.body.message, /Forbidden/);

    // Admin adds verified doctor -> 201 Created
    const createdRes = await request(app)
      .post('/api/doctors')
      .set('Authorization', `Bearer ${adminLogin.body.token}`)
      .send(newDoctorPayload);
    assert.strictEqual(createdRes.status, 201);
    assert.strictEqual(createdRes.body.doctor.bmdc_reg_no, 'A-99001');
  });

  test('GET /api/appointments/doctor/:doctorId should authorize doctor or admin and block patient', async () => {
    const patientLogin = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
    const doctorLogin = await request(app).post('/api/auth/demo-login').send({ role: 'doctor' });

    const forbidden = await request(app)
      .get('/api/appointments/doctor/doc-a-48291')
      .set('Authorization', `Bearer ${patientLogin.body.token}`);
    assert.strictEqual(forbidden.status, 403);

    const allowed = await request(app)
      .get('/api/appointments/doctor/doc-a-48291')
      .set('Authorization', `Bearer ${doctorLogin.body.token}`);
    assert.strictEqual(allowed.status, 200);
    assert.strictEqual(allowed.body.success, true);
  });

  test('POST /api/auth/logout should revoke active JWT token so reuse returns 401', async () => {
    const loginRes = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
    const token = loginRes.body.token;

    // Works before logout
    const beforeLogout = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(beforeLogout.status, 200);

    // Logout with Bearer token
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(logoutRes.status, 200);

    // Subsequent call with revoked token -> 401 Unauthorized
    const afterLogout = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${token}`);
    assert.strictEqual(afterLogout.status, 401);
    assert.match(afterLogout.body.message, /invalidated/i);
  });

  test('Malformed JSON request body should return 400 Bad Request without crashing server', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken-json"');

    assert.strictEqual(res.status, 400);
    assert.strictEqual(res.body.success, false);
    assert.match(res.body.message, /Invalid JSON syntax/);
  });
});
