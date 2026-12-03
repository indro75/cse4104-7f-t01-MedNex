# MedNex – Backend Service (Node.js & Express.js)

> **"Understand Your Symptoms. Find the Right Care."**  
> An AI-Powered Healthcare Assistance and Doctor Recommendation System developed for **CSE 4104: Software Development III**.

---

## 👥 Project & Team Information

- **Course:** CSE 4104 – Software Development III (Section 7F)
- **Team Identifier:** `CSE4104-7F-T01`
- **Backend Architecture & Development Lead:** **Indrojit Sana** (`11230321391`)
- **Database Design Lead:** **Jannatun Nayim Shorno** (`11230321382`)
- **Assigned Repository:** [https://github.com/indro75/cse4104-7f-t01-MedNex.git](https://github.com/indro75/cse4104-7f-t01-MedNex.git)
- **Primary Regional Hub:** Khulna Division, Bangladesh

---

## ⚠️ Core Medical Safety Tenet

> **"MedNex serves as an initial assistance and informational tool. It does not replace professional medical consultation, provide clinical diagnoses, or prescribe medication."**

- Every outbound HTTP response automatically includes `X-Medical-Disclaimer`, `X-Deployment-Hub`, and `X-Emergency-Hotline: 999`.
- Zero-Hallucination Registry: All doctors, BMDC registration numbers, chambers, hospitals, ambulances, and Bangladeshi pharmaceuticals are served exclusively from verified PostgreSQL records.

---

## 🏗️ Backend Architecture & Folder Structure

```text
backend/
├── server.js                      # Express server bootstrap, DB health check & auto-seeder
├── package.json                   # Dependencies & npm scripts (start, dev, db:init, db:seed, test)
├── .env.example                   # Environment configuration template
└── src/
    ├── app.js                     # Express app, Helmet, CORS, safety headers, routers & error handlers
    ├── config/
    │   ├── env.js                 # Environment variable loader
    │   └── db.js                  # PostgreSQL (pg.Pool) & Supabase connection pool + diagnostics
    ├── controllers/               # Request handlers & business logic
    │   ├── ambulanceController.js # 24/7 Khulna ambulance fleet lookup
    │   ├── appointmentController.js # Sequential chamber serial booking & doctor queue
    │   ├── authController.js      # Register, login, demo-login, logout (JWT revocation)
    │   ├── doctorController.js    # Khulna doctor filters & Admin BMDC verification
    │   ├── fitnessController.js   # WHO BMI, BMR, hydration target & longitudinal logs
    │   ├── hospitalController.js  # Khulna hospitals & 24/7 ICU emergency wards
    │   ├── medicineController.js  # Bangladeshi pharma search & drug interaction check
    │   └── userController.js      # User profile & health timeline JSON export
    ├── data/
    │   ├── khulnaMedicalData.js   # Verified Khulna hospitals (8), BMDC doctors (13), ambulances (6)
    │   └── medicineData.js        # Bangladeshi commercial medicines (12) & interaction rules (6)
    ├── database/
    │   ├── schema.sql             # Complete 9-table DDL with PKs, FKs, CHECK validations & indexes
    │   ├── initDb.js              # Database schema initializer & safe migrations (npm run db:init)
    │   └── seed.js                # Idempotent Khulna & starter account seeder (npm run db:seed)
    ├── middlewares/
    │   ├── authMiddleware.js      # JWT verification, token revocation check & RBAC authorize()
    │   ├── errorHandler.js        # Global 400/401/403/404/409/500/503 PostgreSQL & JSON error handler
    │   └── safetyHeaders.js       # Global X-Medical-Disclaimer header injector
    ├── models/                    # Dual-mode PostgreSQL repositories (with offline test fallback)
    │   ├── ambulanceModel.js
    │   ├── appointmentModel.js
    │   ├── bmiLogModel.js
    │   ├── doctorModel.js
    │   ├── healthActivityModel.js
    │   ├── hospitalModel.js
    │   ├── medicineModel.js
    │   └── userModel.js
    ├── routes/                    # Modular Express REST routers
    │   ├── ambulanceRoutes.js
    │   ├── appointmentRoutes.js
    │   ├── authRoutes.js
    │   ├── doctorRoutes.js
    │   ├── fitnessRoutes.js
    │   ├── healthRoutes.js
    │   ├── hospitalRoutes.js
    │   ├── medicineRoutes.js
    │   └── userRoutes.js
    └── utils/
        ├── medicalValidators.js   # GPS coordinate, BMDC doctor & hospital validators
        ├── security.js            # bcryptjs hashing, JWT signing/verification & token blacklist
        └── validators.js          # Request payload validation (Auth, Appointments, BMI, Drugs)
```

---

## 🌐 Implemented REST API Endpoints (Week 06 Core Backend)

### 1. System Diagnostics
- `GET /` — Platform identity, endpoint index, and clinical safety notice
- `GET /api/health` — Server uptime and database/service readiness
- `GET /api/health/db` — Live PostgreSQL connection and latency check
- `GET /api/health/seed-status` — Seeded Khulna registry coverage counts

### 2. Authentication & Role-Based Authorization (`/api/auth`)
- `POST /api/auth/register` — Register patient account (`bcryptjs` password hash + JWT)
- `POST /api/auth/login` — Authenticate credentials and issue 24h JWT
- `POST /api/auth/demo-login` — 1-Click Demo login (`patient`, `doctor`, or `admin` role)
- `POST /api/auth/logout` — Invalidate active Bearer JWT session
- `GET /api/auth/profile` & `PUT /api/auth/profile` — Protected user profile routes

### 3. User Profile & Clinical Timeline (`/api/users`)
- `GET /api/users/profile` — Retrieve authenticated patient profile
- `PUT /api/users/profile` — Update blood group, emergency contact, allergies & chronic ailments
- `GET /api/users/activities` — View chronological patient medical timeline
- `GET /api/users/activities/export` — Download standardized JSON health history export

### 4. Khulna Verified Doctors (`/api/doctors`)
- `GET /api/doctors` — Filter by `specialty`, `area`, `max_fee`, `search`, `verified`
- `GET /api/doctors/specialties` — List covered clinical specialties
- `GET /api/doctors/areas` — List Khulna neighborhoods
- `GET /api/doctors/:id` — Lookup by Doctor ID or BMDC registration number
- `POST /api/doctors` — *(Admin RBAC)* Register new verified BMDC specialist
- `PATCH /api/doctors/:id/verify` — *(Admin RBAC)* Toggle verification badge

### 5. Hospitals & 24/7 Emergency Ambulances (`/api/hospitals`, `/api/ambulances`)
- `GET /api/hospitals` — Filter Khulna hospitals by `area`, `has_icu`, `has_emergency_ward`, `type`
- `GET /api/hospitals/emergency` — List 24/7 ICU & Emergency Departments
- `GET /api/hospitals/:id` — Single hospital details
- `GET /api/ambulances` — Filter 24/7 fleets by `type`, `has_oxygen`, `has_ventilator`, `area`
- `GET /api/ambulances/:id` — Single ambulance dispatch details

### 6. Chamber Serial Appointments (`/api/appointments`)
- `POST /api/appointments` — *(Protected)* Book sequential chamber serial & compute reporting time
- `GET /api/appointments/my` — *(Protected)* View patient's serial reservations
- `GET /api/appointments/doctor/:doctorId` — *(Doctor/Admin RBAC)* View chamber serial queue
- `GET /api/appointments/:id` — *(Owner/Admin)* View appointment detail
- `PATCH /api/appointments/:id/cancel` & `DELETE /api/appointments/:id` — *(Owner/Admin)* Cancel booking

### 7. Medicines, Drug Interactions & Fitness/BMI (`/api/medicines`, `/api/fitness`)
- `GET /api/medicines/search` — Search Bangladeshi brands/generics (`Napa`, `Seclo`, `Ciprocin`)
- `GET /api/medicines/:id` — Detailed medicine monograph
- `POST /api/medicines/interact` — Reciprocal drug-drug contraindication check
- `POST /api/fitness/bmi` — Calculate WHO BMI, BMR, daily hydration target (auto-logs if authenticated)
- `GET /api/fitness/bmi-history` — *(Protected)* Retrieve longitudinal BMI & weight entries

> **Planned Next Sprint (Weeks 08–09):** Google Gemini AI Symptom Triage (`POST /api/symptoms/analyze`), Multimodal Lab Report OCR (`POST /api/reports/analyze`), Medicine Box Vision Identification (`POST /api/medicines/identify-image`), and Clinical First-Aid Protocols (`GET /api/first-aid`).

---

## 🚀 Setup, Database Init & Testing

```bash
cd backend
npm install

# 1. Configure backend/.env with your PostgreSQL or Supabase DATABASE_URL
# 2. Initialize all 9 relational tables, foreign keys, CHECK constraints & indexes:
npm run db:init

# 3. Seed Khulna hospitals, BMDC doctors, 24/7 ambulances, medicines & demo accounts:
npm run db:seed

# 4. Run full automated API & validation test suite (73 passing tests):
npm test

# 5. Start development server on http://localhost:5000:
npm run dev
```
