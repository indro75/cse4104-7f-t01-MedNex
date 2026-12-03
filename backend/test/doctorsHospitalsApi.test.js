const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

const app = require('../src/app');
const DoctorModel = require('../src/models/doctorModel');
const HospitalModel = require('../src/models/hospitalModel');
const UserModel = require('../src/models/userModel');
const { seedKhulnaMedicalData } = require('../src/database/seed');

describe('MedNex Core APIs – Doctors & Hospitals Directory', () => {
  beforeEach(async () => {
    DoctorModel.clearMemoryStore();
    HospitalModel.clearMemoryStore();
    UserModel.clearMemoryStore();
    await seedKhulnaMedicalData({ silent: true });
  });

  describe('Doctors Directory Endpoints (/api/doctors)', () => {
    test('GET /api/doctors should list all verified Khulna doctors', async () => {
      const res = await request(app).get('/api/doctors');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.count, 13);
      assert.ok(Array.isArray(res.body.doctors));
      assert.ok(res.headers['x-medical-disclaimer']);
    });

    test('GET /api/doctors should filter by specialty, area, and max_fee', async () => {
      const res = await request(app).get('/api/doctors?specialty=Cardiology&area=Sonadanga&max_fee=1000');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.count, 1);
      assert.strictEqual(res.body.doctors[0].bmdc_reg_no, 'A-48291');
      assert.strictEqual(res.body.doctors[0].specialty, 'Cardiology');
    });

    test('GET /api/doctors should reject invalid negative max_fee with 400', async () => {
      const res = await request(app).get('/api/doctors?max_fee=-50');
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
    });

    test('GET /api/doctors/specialties and /areas should return registry metadata', async () => {
      const specRes = await request(app).get('/api/doctors/specialties');
      assert.strictEqual(specRes.status, 200);
      assert.ok(specRes.body.specialties.includes('Cardiology'));
      assert.ok(specRes.body.specialties.includes('Neurology'));

      const areaRes = await request(app).get('/api/doctors/areas');
      assert.strictEqual(areaRes.status, 200);
      assert.ok(areaRes.body.areas.includes('Sonadanga'));
      assert.ok(areaRes.body.areas.includes('Boyra'));
    });

    test('GET /api/doctors/:id should return doctor by ID or BMDC and 404 when unknown', async () => {
      const byId = await request(app).get('/api/doctors/doc-a-48291');
      assert.strictEqual(byId.status, 200);
      assert.strictEqual(byId.body.doctor.name, 'Prof. Dr. M. A. Hasan');

      const byBmdc = await request(app).get('/api/doctors/A-51204');
      assert.strictEqual(byBmdc.status, 200);
      assert.strictEqual(byBmdc.body.doctor.specialty, 'Neurology');

      const missing = await request(app).get('/api/doctors/doc-unknown-999');
      assert.strictEqual(missing.status, 404);
      assert.strictEqual(missing.body.success, false);
    });
  });

  describe('Hospitals & Emergency Wards Endpoints (/api/hospitals)', () => {
    test('GET /api/hospitals should list Khulna hospitals and filter by ICU/area', async () => {
      const allRes = await request(app).get('/api/hospitals');
      assert.strictEqual(allRes.status, 200);
      assert.strictEqual(allRes.body.count, 8);
      assert.strictEqual(allRes.body.emergency_hotline, '999');

      const icuSonadanga = await request(app).get('/api/hospitals?area=Sonadanga&has_icu=true');
      assert.strictEqual(icuSonadanga.status, 200);
      assert.strictEqual(icuSonadanga.body.count, 2);
      assert.ok(icuSonadanga.body.hospitals.every((h) => h.has_icu && h.area === 'Sonadanga'));
    });

    test('GET /api/hospitals/emergency should list 24/7 ICU & ER facilities', async () => {
      const res = await request(app).get('/api/hospitals/emergency');
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.count, 6);
      assert.ok(res.body.hospitals.every((h) => h.has_icu && h.has_emergency_ward));
    });

    test('GET /api/hospitals/:id should return hospital details or 404', async () => {
      const kmch = await request(app).get('/api/hospitals/hosp-kmch');
      assert.strictEqual(kmch.status, 200);
      assert.strictEqual(kmch.body.hospital.total_beds, 500);

      const missing = await request(app).get('/api/hospitals/hosp-invalid');
      assert.strictEqual(missing.status, 404);
    });
  });
});
