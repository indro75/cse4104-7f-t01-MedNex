import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MEDICAL_SAFETY_DISCLAIMER,
  BANGLADESH_HOTLINES,
  KHULNA_PRIMARY_HOSPITALS,
  CORE_PLATFORM_FEATURES,
  getPainSeverityInfo,
} from '../src/constants/medical.js';
import { storage, STORAGE_KEYS } from '../src/services/storage.js';
import { authService } from '../src/services/authService.js';
import { healthService } from '../src/services/healthService.js';
import { doctorService } from '../src/services/doctorService.js';
import { hospitalService } from '../src/services/hospitalService.js';
import { ambulanceService } from '../src/services/ambulanceService.js';
import { appointmentService } from '../src/services/appointmentService.js';
import { medicineService } from '../src/services/medicineService.js';
import { fitnessService } from '../src/services/fitnessService.js';
import { userService } from '../src/services/userService.js';
import {
  detectRedFlagEmergency,
  evaluateSymptomsLocally,
  parseLabReportText,
  LAB_REPORT_PRESETS,
} from '../src/services/triageService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');

describe('MedNex Frontend Day 1 Unit & Verification Suite', () => {
  test('FR-02 & NFR-15: Persistent medical disclaimer is defined and contains statutory caution', () => {
    assert.ok(MEDICAL_SAFETY_DISCLAIMER, 'Disclaimer must not be empty');
    assert.match(
      MEDICAL_SAFETY_DISCLAIMER,
      /MedNex serves as an initial assistance and informational tool/i
    );
    assert.match(
      MEDICAL_SAFETY_DISCLAIMER,
      /not replace professional medical consultation/i
    );
    assert.match(MEDICAL_SAFETY_DISCLAIMER, /999/i);
  });

  test('FR-24 & NFR-13: Bangladesh Emergency Hotline constants are configured', () => {
    assert.equal(BANGLADESH_HOTLINES.NATIONAL_EMERGENCY, '999');
    assert.equal(BANGLADESH_HOTLINES.HEALTH_CALL_CENTER, '16263');
  });

  test('Khulna regional medical infrastructure includes verified primary hospitals', () => {
    assert.ok(Array.isArray(KHULNA_PRIMARY_HOSPITALS));
    assert.equal(KHULNA_PRIMARY_HOSPITALS.length, 4);

    const kmch = KHULNA_PRIMARY_HOSPITALS.find((h) => h.id === 'hosp-kmch');
    assert.ok(kmch, 'KMCH hospital record must exist');
    assert.equal(kmch.has_icu, true);
    assert.equal(kmch.has_emergency_ward, true);
  });

  test('Core platform features array covers all 7 proposed SRS capabilities', () => {
    assert.equal(CORE_PLATFORM_FEATURES.length, 7);
    const featureIds = CORE_PLATFORM_FEATURES.map((f) => f.id);
    assert.ok(featureIds.includes('symptom-checker'));
    assert.ok(featureIds.includes('doctor-directory'));
    assert.ok(featureIds.includes('emergency-ambulance'));
    assert.ok(featureIds.includes('first-aid'));
    assert.ok(featureIds.includes('report-analyzer'));
    assert.ok(featureIds.includes('medicine-safety'));
    assert.ok(featureIds.includes('fitness-vitals'));
  });
});

describe('MedNex Frontend Day 2 Design System & Component Library Suite', () => {
  test('FR-09: getPainSeverityInfo accurately classifies subjective pain levels', () => {
    assert.equal(getPainSeverityInfo(2).label, 'Mild Pain');
    assert.equal(getPainSeverityInfo(5).label, 'Moderate Pain');
    assert.equal(getPainSeverityInfo(8).label, 'Severe Pain');
    assert.equal(getPainSeverityInfo(10).label, 'Critical / Excruciating');
  });

  test('Common UI components exist in src/components/common', () => {
    const commonDir = path.join(frontendRoot, 'src', 'components', 'common');
    const expectedComponents = [
      'Badge.jsx',
      'Button.jsx',
      'Alert.jsx',
      'Modal.jsx',
      'ConfirmDialog.jsx',
      'Card.jsx',
      'Input.jsx',
      'Select.jsx',
      'Textarea.jsx',
      'RangeSlider.jsx',
      'Skeleton.jsx',
      'index.js',
    ];

    for (const file of expectedComponents) {
      assert.ok(fs.existsSync(path.join(commonDir, file)), `Missing ${file}`);
    }
  });
});

describe('MedNex Frontend Day 3 Global State & API Service Architecture Suite', () => {
  test('NFR-16: SafeStorage provides memory fallback and standardized STORAGE_KEYS', () => {
    assert.ok(STORAGE_KEYS.AUTH_TOKEN);
    assert.ok(STORAGE_KEYS.AUTH_USER);
    assert.ok(STORAGE_KEYS.HEALTH_TIMELINE);

    const testKey = 'test_token_key';
    storage.setItem(testKey, 'jwt.test.token');
    assert.equal(storage.getItem(testKey), 'jwt.test.token');
    storage.removeItem(testKey);
    assert.equal(storage.getItem(testKey), null);
  });

  test('API Service Layer exports all Week 06 backend integration methods', () => {
    assert.equal(typeof authService.register, 'function');
    assert.equal(typeof authService.login, 'function');
    assert.equal(typeof authService.demoLogin, 'function');
    assert.equal(typeof authService.logout, 'function');
    assert.equal(typeof userService.getActivities, 'function');
    assert.equal(typeof userService.exportActivities, 'function');
    assert.equal(typeof doctorService.listDoctors, 'function');
    assert.equal(typeof doctorService.verifyDoctor, 'function');
    assert.equal(typeof hospitalService.listHospitals, 'function');
    assert.equal(typeof ambulanceService.listAmbulances, 'function');
    assert.equal(typeof appointmentService.bookAppointment, 'function');
    assert.equal(typeof appointmentService.cancelAppointment, 'function');
    assert.equal(typeof medicineService.searchMedicines, 'function');
    assert.equal(typeof medicineService.checkInteraction, 'function');
    assert.equal(typeof fitnessService.calculateAndLogBmi, 'function');
    assert.equal(typeof fitnessService.getBmiHistory, 'function');
    assert.equal(typeof healthService.getSeedStatus, 'function');
  });
});

describe('MedNex Week 07 Integrated Pages, Auth Guards & Clinical Triage Suite', () => {
  test('All required frontend pages and route guards exist', () => {
    const pagesDir = path.join(frontendRoot, 'src', 'pages');
    const requiredPages = [
      'HomePage.jsx',
      'LoginPage.jsx',
      'SignupPage.jsx',
      'DashboardPage.jsx',
      'ProfilePage.jsx',
      'DoctorsPage.jsx',
      'EmergencyPage.jsx',
      'FirstAidPage.jsx',
      'SymptomCheckerPage.jsx',
      'ReportAnalyzerPage.jsx',
      'MedicinesPage.jsx',
      'FitnessPage.jsx',
      'AdminPage.jsx',
      'NotFoundPage.jsx',
    ];
    for (const file of requiredPages) {
      assert.ok(fs.existsSync(path.join(pagesDir, file)), `Missing page ${file}`);
    }

    assert.ok(
      fs.existsSync(path.join(frontendRoot, 'src', 'components', 'auth', 'ProtectedRoute.jsx')),
      'ProtectedRoute.jsx must exist'
    );
    assert.ok(
      fs.existsSync(path.join(frontendRoot, 'src', 'components', 'maps', 'KhulnaMap.jsx')),
      'KhulnaMap.jsx must exist'
    );
    assert.ok(
      fs.existsSync(path.join(frontendRoot, 'src', 'components', 'emergency', 'RedFlagModal.jsx')),
      'RedFlagModal.jsx must exist'
    );
  });

  test('FR-11 / UC-04: Deterministic Red-Flag Interceptor detects emergencies under 50ms', () => {
    const rf = detectRedFlagEmergency(
      'Crushing chest pain radiating to left arm and jaw with severe sweating',
      9
    );
    assert.equal(rf.isEmergency, true);
    assert.ok(rf.latencyMs < 50, `Latency was ${rf.latencyMs}ms`);

    const normal = detectRedFlagEmergency('Mild dull pain in lower abdomen for 3 days', 4);
    assert.equal(normal.isEmergency, false);
  });

  test('FR-10 & FR-12: Local symptom triage maps abdominal symptoms to Gastroenterology', () => {
    const res = evaluateSymptomsLocally({
      symptomsText: 'Persistent dull pain in lower abdomen for 3 days with nausea',
      bodyRegions: ['Abdomen'],
      duration: '1-3 days',
      painSeverity: 6,
    });
    assert.equal(res.isEmergency, false);
    assert.equal(res.recommendedSpecialty, 'Gastroenterology');
    assert.ok(res.questions.length >= 3);
  });

  test('FR-20 to FR-23: Lab report biomarker parser flags low Hemoglobin in CBC Anemia preset', () => {
    const parsed = parseLabReportText(LAB_REPORT_PRESETS[0].rawText);
    assert.ok(parsed.biomarkers.length >= 3);
    const hb = parsed.biomarkers.find((b) => b.key === 'hemoglobin');
    assert.ok(hb);
    assert.equal(hb.status, 'Low');
    assert.ok(parsed.questions.length >= 1);
  });
});
