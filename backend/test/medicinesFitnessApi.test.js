const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

const app = require('../src/app');
const MedicineModel = require('../src/models/medicineModel');
const BmiLogModel = require('../src/models/bmiLogModel');
const UserModel = require('../src/models/userModel');
const HealthActivityModel = require('../src/models/healthActivityModel');
const { seedKhulnaMedicalData } = require('../src/database/seed');

describe('MedNex Core APIs – Medicines, Drug Interactions & Fitness BMI', () => {
  beforeEach(async () => {
    MedicineModel.clearMemoryStore();
    BmiLogModel.clearMemoryStore();
    UserModel.clearMemoryStore();
    HealthActivityModel.clearMemoryStore();
    await seedKhulnaMedicalData({ silent: true });
  });

  describe('Pharmaceutical Search & Drug Interaction Endpoints (/api/medicines)', () => {
    test('GET /api/medicines/search should match Bangladeshi brands and generics', async () => {
      const byBrand = await request(app).get('/api/medicines/search?q=Napa');
      assert.strictEqual(byBrand.status, 200);
      assert.strictEqual(byBrand.body.count, 2);
      assert.ok(byBrand.body.results.every((m) => m.generic_name === 'Paracetamol'));

      const byGeneric = await request(app).get('/api/medicines/search?q=Montelukast');
      assert.strictEqual(byGeneric.status, 200);
      assert.strictEqual(byGeneric.body.count, 1);
      assert.strictEqual(byGeneric.body.results[0].brand_name, 'Monas 10');

      const ppiResults = await request(app).get('/api/medicines/search?q=Omeprazole');
      assert.strictEqual(ppiResults.status, 200);
      assert.strictEqual(ppiResults.body.count, 2); // Seclo (Omeprazole) + Sergel (Esomeprazole)
    });

    test('POST /api/medicines/interact should detect reciprocal contraindications by brand or generic', async () => {
      // Test Ciprofloxacin + Entacyd Plus (brand resolution -> Aluminium Hydroxide antacid)
      const res = await request(app)
        .post('/api/medicines/interact')
        .send({
          drug1: 'Ciprocin',
          drug2: 'Entacyd Plus'
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.interaction_found, true);
      assert.strictEqual(res.body.severity, 'Moderate / Caution');
      assert.match(res.body.effect, /chelate/i);

      // Duplicate Paracetamol intake (Napa + Napa Extend) -> Severe
      const dupRes = await request(app)
        .post('/api/medicines/interact')
        .send({
          drug1: 'Napa',
          drug2: 'Napa Extend'
        });
      assert.strictEqual(dupRes.status, 200);
      assert.strictEqual(dupRes.body.interaction_found, true);
      assert.strictEqual(dupRes.body.severity, 'Severe / Contraindicated');
    });

    test('POST /api/medicines/interact should validate missing fields with 400', async () => {
      const res = await request(app).post('/api/medicines/interact').send({ drug1: 'Napa' });
      assert.strictEqual(res.status, 400);
      assert.strictEqual(res.body.success, false);
    });
  });

  describe('Fitness & Longitudinal BMI Endpoints (/api/fitness)', () => {
    test('POST /api/fitness/bmi should compute WHO BMI, BMR, and hydration target', async () => {
      const res = await request(app)
        .post('/api/fitness/bmi')
        .send({
          weight_kg: 72,
          height_cm: 172,
          age: 26,
          gender: 'Male'
        });

      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.success, true);
      assert.strictEqual(res.body.bmi, 24.34);
      assert.strictEqual(res.body.category, 'Normal weight');
      assert.ok(res.body.bmr > 1500);
      assert.strictEqual(res.body.water_target_liters, 2.52);
      assert.strictEqual(res.body.saved, false); // Guest user
    });

    test('POST /api/fitness/bmi and GET /api/fitness/bmi-history should persist logs for authenticated users', async () => {
      const loginRes = await request(app).post('/api/auth/demo-login').send({ role: 'patient' });
      const token = loginRes.body.token;

      const postRes = await request(app)
        .post('/api/fitness/bmi')
        .set('Authorization', `Bearer ${token}`)
        .send({
          weight_kg: 74,
          height_cm: 173,
          notes: 'Weekly check-in'
        });

      assert.strictEqual(postRes.status, 200);
      assert.strictEqual(postRes.body.saved, true);
      assert.ok(postRes.body.log);

      const histRes = await request(app)
        .get('/api/fitness/bmi-history')
        .set('Authorization', `Bearer ${token}`);

      assert.strictEqual(histRes.status, 200);
      assert.ok(histRes.body.count >= 2); // Seeded baseline + newly logged
    });

    test('POST /api/fitness/bmi should reject invalid metrics with 400', async () => {
      const res = await request(app)
        .post('/api/fitness/bmi')
        .send({ weight_kg: -10, height_cm: 10 });
      assert.strictEqual(res.status, 400);
      assert.ok(res.body.errors.length >= 2);
    });
  });
});
