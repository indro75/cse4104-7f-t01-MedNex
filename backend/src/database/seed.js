const {
  VERIFIED_HOSPITALS,
  VERIFIED_DOCTORS,
  VERIFIED_AMBULANCES
} = require('../data/khulnaMedicalData');
const { VERIFIED_MEDICINES, DRUG_INTERACTIONS } = require('../data/medicineData');
const HospitalModel = require('../models/hospitalModel');
const DoctorModel = require('../models/doctorModel');
const AmbulanceModel = require('../models/ambulanceModel');
const MedicineModel = require('../models/medicineModel');
const UserModel = require('../models/userModel');
const BmiLogModel = require('../models/bmiLogModel');
const HealthActivityModel = require('../models/healthActivityModel');
const { hashPassword } = require('../utils/security');
const { checkDbConnection } = require('../config/db');

const SEED_ACCOUNTS = [
  {
    id: 'demo-user-khulna',
    name: 'Tanvir Hasan',
    email: 'demo.patient@mednex.org',
    password: 'DemoPatient@123',
    role: 'patient',
    phone: '01711000000',
    age: 34,
    gender: 'Male',
    blood_group: 'B+',
    city: 'Khulna',
    emergency_contact: '01811000000',
    allergies: ['Penicillin', 'Dust'],
    chronic_conditions: ['Mild Asthma']
  },
  {
    id: 'admin-user-khulna',
    name: 'System Admin (BMDC Governance)',
    email: 'admin@mednex.org',
    password: 'AdminMedNex@123',
    role: 'admin',
    phone: '01700000001',
    age: 38,
    gender: 'Male',
    blood_group: 'O+',
    city: 'Khulna',
    emergency_contact: '999',
    allergies: [],
    chronic_conditions: []
  },
  {
    id: 'doctor-user-hasan',
    name: 'Prof. Dr. M. A. Hasan',
    email: 'dr.hasan@mednex.org',
    password: 'DoctorMedNex@123',
    role: 'doctor',
    phone: '+8801711223344',
    age: 52,
    gender: 'Male',
    blood_group: 'A+',
    city: 'Khulna',
    emergency_contact: '041-761535',
    allergies: [],
    chronic_conditions: []
  }
];

/**
 * Seed verified Khulna healthcare facilities, doctors, ambulances, medicines,
 * drug interactions, and starter accounts across all tables idempotently.
 *
 * @param {Object} options
 * @param {boolean} [options.silent=false] - Suppress console output
 * @param {boolean} [options.includeExtended=true] - Seed ambulances, medicines, interactions & starter accounts
 */
async function seedKhulnaMedicalData({ silent = false, includeExtended = true } = {}) {
  const log = (...args) => {
    if (!silent) console.log(...args);
  };

  log('='.repeat(70));
  log('🌱 MedNex Database Seeder – Khulna Division Healthcare Registry');
  log('   Sources: BMDC Registry, DGHS Khulna & DGDA Pharmaceutical Index');
  log('='.repeat(70));

  const dbStatus = await checkDbConnection();
  if (dbStatus.connected) {
    log(`✅ Active Database Connected: "${dbStatus.database}" (${dbStatus.latencyMs}ms latency)`);
  } else {
    log(`ℹ️ Database mode: ${dbStatus.mode} (${dbStatus.message})`);
    log('   Seeding in-memory and prepared models for operational readiness.');
  }

  // 1. Seed Hospitals
  log('\n🏥 Seeding Verified Khulna Hospitals...');
  let hospitalsSeeded = 0;
  for (const hosp of VERIFIED_HOSPITALS) {
    try {
      const existing = await HospitalModel.findHospitalById(hosp.id);
      if (!existing) {
        await HospitalModel.createHospital(hosp);
        hospitalsSeeded++;
        log(`   + [Hospital] ${hosp.name} (${hosp.area}, Beds: ${hosp.total_beds})`);
      } else {
        log(`   = [Hospital Exists] ${hosp.name}`);
      }
    } catch (err) {
      log(`   ! [Hospital Notice] ${hosp.name}: ${err.message}`);
    }
  }

  // 2. Seed Doctors
  log('\n👨‍⚕️ Seeding Verified BMDC Specialist Doctors...');
  let doctorsSeeded = 0;
  for (const doc of VERIFIED_DOCTORS) {
    try {
      const existing = await DoctorModel.findDoctorByBmdc(doc.bmdc_reg_no);
      if (!existing) {
        await DoctorModel.createDoctor(doc);
        doctorsSeeded++;
        log(`   + [Doctor] ${doc.name} (BMDC: ${doc.bmdc_reg_no}, ${doc.specialty})`);
      } else {
        log(`   = [Doctor Exists] ${doc.name} (BMDC: ${doc.bmdc_reg_no})`);
      }
    } catch (err) {
      log(`   ! [Doctor Notice] ${doc.name}: ${err.message}`);
    }
  }

  let ambulancesSeeded = 0;
  let medicinesSeeded = 0;
  let interactionsSeeded = 0;
  let usersSeeded = 0;

  if (includeExtended) {
    // 3. Seed Ambulances
    log('\n🚑 Seeding 24/7 Khulna Ambulance Fleets...');
    for (const amb of VERIFIED_AMBULANCES) {
      try {
        const existing = await AmbulanceModel.findAmbulanceById(amb.id);
        if (!existing) {
          await AmbulanceModel.createAmbulance(amb);
          ambulancesSeeded++;
          log(`   + [Ambulance] ${amb.name} (${amb.type})`);
        }
      } catch (err) {
        log(`   ! [Ambulance Notice] ${amb.name}: ${err.message}`);
      }
    }

    // 4. Seed Medicines
    log('\n💊 Seeding Bangladeshi Commercial Pharmaceuticals...');
    for (const med of VERIFIED_MEDICINES) {
      try {
        const existing = await MedicineModel.findMedicineById(med.id);
        if (!existing) {
          await MedicineModel.createMedicine(med);
          medicinesSeeded++;
          log(`   + [Medicine] ${med.brand_name} (${med.generic_name} ${med.strength})`);
        }
      } catch (err) {
        log(`   ! [Medicine Notice] ${med.brand_name}: ${err.message}`);
      }
    }

    // 5. Seed Drug-Drug Interactions
    log('\n⚠️ Seeding Drug-Drug Interaction Matrix...');
    for (const rule of DRUG_INTERACTIONS) {
      try {
        await MedicineModel.createInteraction(rule);
        interactionsSeeded++;
      } catch (err) {
        log(`   ! [Interaction Notice] ${rule.drug1} + ${rule.drug2}: ${err.message}`);
      }
    }

    // 6. Seed Starter Role Accounts & Sample Vitals for Demo Patient
    log('\n🔐 Seeding Starter Role Accounts (Patient, Doctor, Admin)...');
    for (const account of SEED_ACCOUNTS) {
      try {
        const existing = await UserModel.findUserByEmail(account.email);
        if (!existing) {
          const password_hash = await hashPassword(account.password);
          const created = await UserModel.createUser({
            ...account,
            password_hash
          });
          usersSeeded++;
          log(`   + [User:${account.role}] ${created.email}`);

          if (account.role === 'patient') {
            await BmiLogModel.createBmiLog({
              user_id: created.id,
              date: '2026-11-28',
              weight_kg: 71.5,
              height_cm: 173,
              bmi: 23.89,
              category: 'Normal weight',
              notes: 'Initial baseline wellness screening'
            });
            await HealthActivityModel.createActivity({
              user_id: created.id,
              type: 'account_initialized',
              title: 'MedNex Health Profile Initialized',
              summary: 'Patient profile configured for Khulna Division clinical navigation.',
              tag: 'Profile',
              severity: 'Normal'
            });
          }
        }
      } catch (err) {
        log(`   ! [User Notice] ${account.email}: ${err.message}`);
      }
    }
  }

  const allSpecialties = await DoctorModel.getAllSpecialties();
  const allAreas = await DoctorModel.getAllAreas();
  const totalHospitals = await HospitalModel.countHospitals();
  const totalDoctors = await DoctorModel.countDoctors();
  const totalAmbulances = await AmbulanceModel.countAmbulances();
  const totalMedicines = await MedicineModel.countMedicines();
  const totalInteractions = await MedicineModel.countInteractions();

  log('\n' + '='.repeat(70));
  log('🎉 Khulna Healthcare Registry Seeding Summary:');
  log(` • Hospitals Verified        : ${totalHospitals} (New: ${hospitalsSeeded})`);
  log(` • Doctors Verified (BMDC)   : ${totalDoctors} (New: ${doctorsSeeded})`);
  log(` • 24/7 Ambulance Units      : ${totalAmbulances} (New: ${ambulancesSeeded})`);
  log(` • Commercial Medicines      : ${totalMedicines} (New: ${medicinesSeeded})`);
  log(` • Drug Interaction Rules    : ${totalInteractions}`);
  log(` • Demo Accounts Seeded      : ${usersSeeded}`);
  log(` • Medical Specialties       : ${allSpecialties.length} (${allSpecialties.join(', ')})`);
  log(` • Khulna Geographical Hubs  : ${allAreas.length} (${allAreas.join(', ')})`);
  log('='.repeat(70) + '\n');

  return {
    hospitals: totalHospitals,
    doctors: totalDoctors,
    ambulances: totalAmbulances,
    medicines: totalMedicines,
    interactions: totalInteractions,
    specialties: allSpecialties,
    areas: allAreas
  };
}

if (require.main === module) {
  seedKhulnaMedicalData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('❌ Seeding failed:', err);
      process.exit(1);
    });
}

module.exports = {
  seedKhulnaMedicalData,
  SEED_ACCOUNTS
};
