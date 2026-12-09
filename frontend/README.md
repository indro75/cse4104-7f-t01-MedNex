# MedNex – Frontend Client (React 18 + Vite 6 + Tailwind CSS 3)

> **"Understand Your Symptoms. Find the Right Care."**  
> An AI-Powered Healthcare Assistance and Doctor Recommendation System developed for **CSE 4104: Software Development III**.

---

## 👥 Project & Team Information

- **Course:** CSE 4104 – Software Development III
- **Team Name:** `CSE4104-7F-T01` (Section 7F)
- **Frontend Architecture & UI/UX Lead:** **Sristy Shaha** (`11230321397`)
- **Backend Architecture & Development Lead:** Indrojit Sana (`11230321391`)
- **AI & Machine Learning Lead:** Towfiq Ahmed (`11230321388`)
- **Database Design & Management Lead:** Jannatun Nayim Shorno (`11230321382`)
- **Assigned Repository:** [https://github.com/indro75/cse4104-7f-t01-MedNex.git](https://github.com/indro75/cse4104-7f-t01-MedNex.git)
- **Primary Regional Deployment:** Khulna Division, Bangladesh

---

## ⚠️ Core Medical Safety Tenet

> **"MedNex serves as an initial assistance and informational tool. It does not replace professional medical consultation, provide clinical diagnoses, or prescribe medication."**

- **Persistent Safety Disclaimer (NFR-15, FR-02):** Every clinical page, report evaluation, triage outcome, and first-aid guide renders a persistent advisory banner.
- **Immediate Red-Flag Interception (< 50ms) (FR-11, FR-24):** Acute symptoms (crushing chest pain radiating to arm/jaw, stroke signs, severe respiratory distress, massive hemorrhage) immediately suppress standard flows and launch a full-screen Crimson Emergency Takeover Modal directing the user to dial **999**.
- **Khulna Regional Focus (FR-13, FR-28):** Dynamic integration with verified registries for Khulna Medical College Hospital (KMCH), Shaheed Sheikh Abu Naser Specialized Hospital, Gazi Medical, City Medical, and BMDC specialists.

---

## ✅ Completed Screens & Backend API Integration Matrix

| Screen / Route | Auth / RBAC | Integrated Backend REST APIs | Key Features Implemented |
| :--- | :---: | :--- | :--- |
| **Landing / Home (`/`)** | Public | `GET /api/health`, `/api/health/seed-status`, `/api/hospitals/emergency` | Hero section, live API & registry diagnostics, 7 feature cards, dynamic Khulna 24/7 ER hospital preview. |
| **Login (`/login`)** | Public | `POST /api/auth/login`, `POST /api/auth/demo-login` | Email/password validation, visibility toggle, Forgot Password recovery modal (FR-05), 1-Click Demo Patient/Doctor/Admin logins. |
| **Registration (`/signup`)** | Public | `POST /api/auth/register` | Full Name, Email, BD Phone, Password (`≥6` chars), Age, Gender, Blood Group, City, Allergies/Conditions, mandatory FR-02 Consent checkbox. |
| **Patient Dashboard (`/dashboard`)** | Protected (JWT) | `GET /api/appointments/my`, `DELETE /api/appointments/:id`, `GET /api/users/activities`, `GET /api/fitness/bmi-history`, `GET /api/appointments/doctor/:id` | Active Chamber Serial Ticket Pill with cancel confirmation dialog, Doctor queue view (UC-12), 6 quick services, live BMI score, synced Health Timeline. |
| **Clinical Profile (`/profile`)** | Protected (JWT) | `GET /api/users/profile`, `PUT /api/users/profile`, `GET /api/users/activities/export` | Editable patient demographics, Blood Group, Emergency Contact, interactive Allergies/Chronic Conditions tag managers, JSON medical history export. |
| **Khulna Doctors (`/doctors`)** | Public / Booking Auth | `GET /api/doctors`, `/specialties`, `/areas`, `POST /api/appointments` | Specialty/Area/Max Fee filters, List & interactive **Leaflet.js** OpenStreetMap views, verified BMDC badges, Chamber Serial Booking Modal. |
| **Emergency & ER (`/emergency`)** | Public | `GET /api/ambulances`, `GET /api/hospitals` | 1-tap `tel:999` & `16263` hotlines, 24/7 ambulance equipment filters (ICU, BLS, Oxygen, Ventilator), Khulna ER hospital list & Leaflet Map. |
| **First Aid & CPR (`/first-aid`)** | Public (Offline) | Offline-capable clinical protocols | Burns, Bleeding, Choking, Snakebites, R.I.C.E., Heat Stroke DOs/DON'Ts + working **Web Audio CPR Metronome (100–120 BPM)**. |
| **AI Symptom Triage (`/symptom-checker`)** | Public | `GET /api/doctors?specialty=...`, `/api/hospitals/emergency`, `/api/ambulances` | Interactive 7-region **SVG Anatomical Body Map**, Pain Scale (1–10), `<50ms` deterministic Red-Flag Modal, specialty routing & live Khulna doctor links. |
| **Lab Report Analyzer (`/report-analyzer`)** | Public | Client-side OCR & biomarker engine | PDF/PNG/JPEG/TXT drag-and-drop upload, 4 sample panels (CBC, Lipid, Pre-Diabetes, LFT), threshold status gauges, plain summary & Doctor Question Checklist. |
| **Medicines & Interactions (`/medicines`)** | Public | `GET /api/medicines/search`, `POST /api/medicines/interact` | Bangladeshi brand/generic search (BDT `৳` prices), simulated Box OCR scan, reciprocal drug-drug interaction matrix checker. |
| **Fitness & Vitals (`/fitness`)** | Public / JWT Persist | `POST /api/fitness/bmi`, `GET /api/fitness/bmi-history` | BMI, WHO category, Mifflin-St Jeor BMR, hydration target, **Recharts** longitudinal weight/BMI curve, JSON export. |
| **Admin BMDC Audit (`/admin`)** | Admin RBAC | `GET /api/health/seed-status`, `POST /api/doctors`, `PATCH /api/doctors/:id/verify` | Role-guarded governance dashboard, registry metrics, live BMDC verification audit toggle & Add Verified Doctor modal. |

---

## 📅 20-Day Frontend Implementation Roadmap Status

- **Days 01–03:** Vite + React 18 SPA foundation, Tailwind CSS Clinical Design System (`/design-system`), `AuthContext` & `HealthContext` (`/state-architecture`).
- **Days 04–10:** Complete Authentication (`Login`, `Signup`, `ProtectedRoute`, `403 Guard`), Patient Dashboard, Profile Management, Emergency & Ambulance Hub, Leaflet.js Khulna Maps, Verified Doctor Directory & Chamber Serial Booking.
- **Days 11–20:** Interactive SVG Body Map, AI Symptom Triage with `<50ms` Crimson Red-Flag 999 Modal, First Aid & Web Audio CPR Metronome, Lab Report Biomarker Analyzer, Bangladeshi Medicine Directory & Interaction Matrix, Recharts BMI Vitals Tracker, and Admin BMDC Audit Panel.

---

## 🚀 Setup & Execution

### 1. Requirements
- Node.js (v18+ or v20+)
- npm (v9+)

### 2. Installation & Run
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server (with /api proxy to backend port 5000)
npm run dev
```
*Application launches on `http://localhost:5173`.*

### 3. Production Build & Tests
```bash
# Build optimized production chunks (dist/)
npm run build

# Run automated unit & clinical safety verification tests
npm test
```

---

## 🏗️ Folder Structure

```text
frontend/
├── dist/                          # Production build output (code-split chunks)
├── public/
│   └── mednex-logo.svg            # MedNex clinical SVG logo & favicon
├── src/
│   ├── components/
│   │   ├── auth/                  # ProtectedRoute.jsx (JWT & RBAC 403 Guard)
│   │   ├── common/                # Alert, Badge, Button, Card, ConfirmDialog, Input, Modal, RangeSlider, Select, Skeleton, Textarea
│   │   ├── doctors/               # BookingModal.jsx (Sequential Serial Reservation)
│   │   ├── emergency/             # RedFlagModal.jsx (<50ms Crimson 999 Takeover)
│   │   ├── layout/                # Header, Footer, Layout, MobileBottomNav, MobileDrawer, SafetyDisclaimerBanner
│   │   ├── maps/                  # KhulnaMap.jsx (Leaflet.js OpenStreetMap Pins)
│   │   └── triage/                # AnatomicalBodyMap.jsx (Interactive 7-Region SVG)
│   ├── constants/                 # medical.js (Disclaimers, Hotlines, Khulna Offline Fallback, Pain Scale)
│   ├── context/                   # AuthContext.jsx, HealthContext.jsx
│   ├── pages/                     # Home, Login, Signup, Dashboard, Profile, Doctors, Emergency, FirstAid, SymptomChecker, ReportAnalyzer, Medicines, Fitness, Admin, DesignSystem, StateArchitecture, NotFound
│   ├── services/                  # api.js, authService.js, userService.js, doctorService.js, hospitalService.js, ambulanceService.js, appointmentService.js, medicineService.js, fitnessService.js, healthService.js, triageService.js, storage.js
│   └── styles/                    # index.css
├── test/
│   └── frontend.test.js           # Automated unit & clinical verification tests
├── vite.config.js                 # Vite config with /api proxy & manualChunks
└── README.md                      # Frontend documentation
```
