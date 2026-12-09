# MedNex – AI-Powered Healthcare Assistance & Doctor Recommendation System

> **"Understand Your Symptoms. Find the Right Care."**  
> An AI-Powered Healthcare Assistance and Doctor Recommendation System developed for **CSE 4104: Software Development III**.

---

## 📑 Project & Submission Overview

**MedNex** is a full-stack, ethical healthcare companion platform engineered to bridge critical clinical navigation, health literacy, and doctor triage gaps across Bangladesh, with a localized deployment focused on the **Khulna Metropolitan & Divisional area**.

This repository contains the complete codebase, system architecture blueprints, database schemas, UML modeling diagrams, UI/UX wireframes, development planning, and academic deliverables across **Phase 2 (System Design & Software Architecture)**, **Phase 3 (UI/UX Design)**, **Phase 4 / Week 06 (Backend & Database)**, and **Phase 5 / Week 07 (Frontend Development & Backend API Integration)**.

### 🌟 Core Clinical Tenets
1. **Zero-Hallucination Verified Registry:** Doctor profiles, BMDC registration numbers, regional hospitals, and emergency ambulance contacts are sourced exclusively from authenticated registries (Khulna Medical College Hospital, Sheikh Abu Naser Specialized Hospital, Gazi Medical, City Medical).
2. **Deterministic Emergency Interception (< 50ms):** Acute red-flag medical emergencies (myocardial infarction, acute stroke, massive hemorrhage, severe respiratory failure) suppress conversational AI flows and immediately initiate 1-tap dialing to the **Bangladesh National Emergency 999 Helpline** and local ICU trauma centers.
3. **Ethical Non-Diagnostic Boundary:** MedNex assists with clinical triage navigation and health literacy; it does not issue prescription medication or replace certified in-person physician examinations.

---

## 👥 Team Information (Section 7F, Team 01)

- **Course:** CSE 4104 – Software Development III
- **Team Name / Identifier:** `CSE4104-7F-T01`
- **Section:** `7F`
- **Assigned Repository:** [https://github.com/indro75/cse4104-7f-t01-MedNex.git](https://github.com/indro75/cse4104-7f-t01-MedNex.git)
- **Figma UI Prototype (`CSE4104-7F-T01_MedNex_UI`):** [Open Interactive Figma Board](https://www.figma.com/design/DolIuAVa4rgbF5mz5S6E13/CSE4104-7F-T01_MedNex_UI?node-id=0-1&t=yOWnZGhPYuf1ukPn-1)
- **Primary Regional Hub:** Khulna Division, Bangladesh

### Members & Responsibilities

| Member Name | Student ID | Assigned Project Role | Focus Area |
| :--- | :---: | :--- | :--- |
| **Indrojit Sana** *(Team Leader)* | `11230321391` | Backend Architecture & Engineering | Node.js Express REST API, Security, Auth & System Integration |
| **Sristy Shaha** | `11230321397` | Frontend Development & UI/UX | React 18 SPA, Tailwind CSS, Lucide, Interactive Anatomical Map |
| **Towfiq Ahmed** | `11230321388` | AI & Machine Learning Integration | Google Gemini API, Red-Flag Interceptor & Report OCR |
| **Jannatun Nayim Shorno** | `11230321382` | Database Design & Management | PostgreSQL Schema, ERD, Indexing & Khulna Healthcare Seed DB |

---

## 📁 Repository Structure

The repository is structured strictly according to course guidelines:

```text
cse4104-7f-t01-MedNex/
├── frontend/                   # React 18 Single Page Application (Vite, Tailwind CSS, Lucide)
│   ├── src/                    # Components, pages, layouts, services, context
│   ├── public/                 # Static assets, SVG icons, and redirects
│   └── package.json            # Frontend dependency manifest
├── backend/                    # Node.js & Express.js REST API service
│   ├── src/                    # Controllers, routes, models, middlewares, database
│   ├── test/                   # Automated API test suites (Supertest & node:test)
│   └── server.js               # Application HTTP server entry point
├── database/                   # PostgreSQL relational database persistence
│   ├── schema.sql              # Complete DDL relational schema for all 9 tables
│   └── README.md               # Persistence layer overview & data dictionary
├── design/                     # UI/UX wireframes, user flow & development plan PDFs
│   ├── CSE4104-7F-T01_Wireframes.pdf      # High-resolution Desktop & Mobile UI blueprints
│   ├── CSE4104-7F-T01_UserFlow.pdf        # End-to-End User Flow & Safety Navigation
│   └── CSE4104-7F-T01_DevelopmentPlan.pdf # 6-Week Roadmap, Task Matrix & Tech Stack
├── documentation/              # Formal academic specifications & submission PDFs
│   ├── CSE4104-7F-T01_FrontendProgress.pdf # Week 07 Frontend Progress & API Report
│   ├── CSE4104-7F-T01_UI_Screenshots.pdf   # Week 07 Full UI & Responsive Screenshots PDF
│   ├── CSE4104-7F-T01_BackendProgress.pdf  # Week 06 Backend Progress & Auth Report
│   ├── CSE4104-7F-T01_DatabaseDesign.pdf   # PostgreSQL 9-table DDL & Data Dictionary PDF
│   ├── CSE4104-7F-T01_SystemDesign.pdf     # Master System Design & Architecture PDF
│   └── CSE4104-7F-T01_UIDesign.pdf         # Master UI/UX Design & Development Plan PDF
├── screenshots/                # Week 07 Frontend Desktop, Tablet & Mobile UI screenshots
├── postman/                    # Postman API testing collection & environment scripts
│   └── CSE4104-7F-T01_APICollection.json # Exported v2.1 API test collection (25+ requests)
├── diagrams/                   # High-resolution standalone diagram exports (PDF)
│   ├── CSE4104-7F-T01_ArchitectureDiagram.pdf # 4-Tier Enterprise Architecture Diagram
│   ├── CSE4104-7F-T01_ERDiagram.pdf           # Entity Relationship Diagram (9 tables)
│   ├── CSE4104-7F-T01_UseCaseDiagram.pdf      # UML Use Case Diagram (4 actors, 14 UCs)
│   ├── CSE4104-7F-T01_ActivityDiagram.pdf     # UML Activity Diagram (Triage & Booking)
│   └── CSE4104-7F-T01_AIWorkflowDiagram.pdf   # AI Integration & Inference Pipeline
└── README.md                   # Repository guide, setup instructions & weekly roadmap
```

---

## 📄 Submission Deliverables & Direct Links

All deliverables follow the official course naming convention (`CSE4104-7F-T01_*`):

| Deliverable | File Path | Format | Description |
| :--- | :--- | :---: | :--- |
| **Frontend Progress Report** | [`documentation/CSE4104-7F-T01_FrontendProgress.pdf`](./documentation/CSE4104-7F-T01_FrontendProgress.pdf) | PDF (A4) | **Phase 5 / Week 07 Report** covering Frontend Tech Stack, all 13 Completed Pages, Connected Backend APIs, JWT/RBAC Flow, Progress Matrix, Verification Screenshots & GitHub Link. |
| **UI Implementation Screenshots** | [`documentation/CSE4104-7F-T01_UI_Screenshots.pdf`](./documentation/CSE4104-7F-T01_UI_Screenshots.pdf) | PDF (A4) | Complete 21-screen showcase covering Home, Login, Signup, Dashboard, Profile, Doctors + Leaflet Map, Symptom Triage + `<50ms` Red-Flag Modal, Lab Reports, Medicines, Emergency CPR, Recharts BMI, Admin BMDC Panel, Tablet (`768px`) & Mobile (`390px`) views. |
| **Frontend UI & API Screenshots** | [`screenshots/`](./screenshots/) | PNG | Standalone high-resolution PNG captures of live Frontend–Backend integration, responsive layouts, and GitHub commit activity. |
| **Backend Progress Report** | [`documentation/CSE4104-7F-T01_BackendProgress.pdf`](./documentation/CSE4104-7F-T01_BackendProgress.pdf) | PDF (A4) | **Phase 4 / Week 06 Report** covering Tech Stack, Database Summary, Implemented APIs, JWT/RBAC Auth Workflow, Progress Metrics, API Test Screenshots & GitHub Link. |
| **Database Design Specification** | [`documentation/CSE4104-7F-T01_DatabaseDesign.pdf`](./documentation/CSE4104-7F-T01_DatabaseDesign.pdf) | PDF (A4) | Complete PostgreSQL relational schema documentation covering all 9 tables, PKs, FKs, CHECK constraints, indexes, and ER cardinality summary. |
| **Postman API Collection** | [`postman/CSE4104-7F-T01_APICollection.json`](./postman/CSE4104-7F-T01_APICollection.json) | JSON | Postman v2.1 collection with 9 resource folders, bearer auth automation, and response verification scripts. |
| **Verification Screenshots** | [`documentation/screenshots/`](./documentation/screenshots/) | PNG | Visual evidence of live Supabase tables, API test results, JWT/RBAC auth flow, backend structure, and GitHub repository activity. |
| **UI/UX Design & Development Plan** | [`documentation/CSE4104-7F-T01_UIDesign.pdf`](./documentation/CSE4104-7F-T01_UIDesign.pdf) | PDF (A4) | **Phase 3 Master PDF** combining Cover Page, Team Matrix, Design Tokens, Figma Overview, 13 Desktop + 4 Mobile Wireframes, User Flow Diagram, Weeks 06–11 Roadmap, and Final Tech Stack. |
| **UI Wireframes Showcase** | [`design/CSE4104-7F-T01_Wireframes.pdf`](./design/CSE4104-7F-T01_Wireframes.pdf) | PDF | Standalone Figma overview (`CSE4104-7F-T01_MedNex_UI`) + enlarged Desktop & 390px Mobile screen blueprints. |
| **End-to-End User Flow Diagram** | [`design/CSE4104-7F-T01_UserFlow.pdf`](./design/CSE4104-7F-T01_UserFlow.pdf) | PDF | Complete navigation map covering Onboarding, JWT Auth, Gemini AI Triage, `<50ms` 999 Override, Doctor Serials & Admin Audit. |
| **Development Plan & Tech Stack** | [`design/CSE4104-7F-T01_DevelopmentPlan.pdf`](./design/CSE4104-7F-T01_DevelopmentPlan.pdf) | PDF | 6-Week Gantt timeline (Weeks 06–11), per-member task matrix, and confirmed Node/Express/React/PostgreSQL/Gemini stack. |
| **Master System Design Document** | [`documentation/CSE4104-7F-T01_SystemDesign.pdf`](./documentation/CSE4104-7F-T01_SystemDesign.pdf) | PDF (A4) | **Phase 2 Master PDF** combining Architecture, ERD, Use Case, Activity Diagram, API Design, AI Workflow, and References. |
| **System Architecture Diagram** | [`diagrams/CSE4104-7F-T01_ArchitectureDiagram.pdf`](./diagrams/CSE4104-7F-T01_ArchitectureDiagram.pdf) | PDF | 4-Tier Enterprise Architecture: React SPA, Express API, Gemini AI Engine & PostgreSQL Persistence. |
| **Entity Relationship Diagram (ERD)** | [`diagrams/CSE4104-7F-T01_ERDiagram.pdf`](./diagrams/CSE4104-7F-T01_ERDiagram.pdf) | PDF | Complete 9-table normalized schema with Primary Keys, Foreign Keys, Unique Keys, and 1:N cardinalities. |
| **Updated UML Use Case Diagram** | [`diagrams/CSE4104-7F-T01_UseCaseDiagram.pdf`](./diagrams/CSE4104-7F-T01_UseCaseDiagram.pdf) | PDF | All 4 actors (Patient, Doctor, Emergency 999, Admin) across 14 use cases with `<<extend>>` and `<<include>>` links. |
| **UML Activity Diagram** | [`diagrams/CSE4104-7F-T01_ActivityDiagram.pdf`](./diagrams/CSE4104-7F-T01_ActivityDiagram.pdf) | PDF | Multi-lane swimlane workflows for AI Clinical Triage & Chamber Appointment Serial Booking. |
| **AI Integration Workflow Diagram** | [`diagrams/CSE4104-7F-T01_AIWorkflowDiagram.pdf`](./diagrams/CSE4104-7F-T01_AIWorkflowDiagram.pdf) | PDF | Dual-phase pipeline: Local Regex Emergency Interception (< 50ms) + Google Gemini Multimodal Inference. |
| **Database Schema DDL** | [`database/schema.sql`](./database/schema.sql) | SQL | PostgreSQL DDL script with tables, indexes, constraints, and cascade relationships. |

---

## 🏛️ System Architecture Summary

The MedNex system architecture follows a decoupled 4-tier topology:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   TIER 1: PRESENTATION LAYER (SPA)                     │
│  React 18 + Vite | Tailwind CSS | Visual SVG Body Map | Leaflet OSM     │
│  Web Audio 100-120 BPM CPR Metronome | Recharts Longitudinal Curves    │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ REST API / HTTPS / JSON / CORS
┌──────────────────────────────────▼─────────────────────────────────────┐
│                 TIER 2: APPLICATION API LAYER (NODE.JS)                │
│  Express.js REST Gateway | Helmet Security | JWT Authentication        │
│  Input Sanitization | Persistent X-Medical-Disclaimer Header Injection │
└───────────────────┬─────────────────────────────────┬──────────────────┘
                    │ Inference                       │ SQL Queries
┌───────────────────▼──────────────────────┐  ┌───────▼──────────────────┐
│      TIER 3: AI & CLINICAL RULES         │  │ TIER 4: PERSISTENCE      │
│ • Deterministic Red-Flag (< 50ms regex)  │  │ • PostgreSQL / Supabase  │
│ • Google Gemini 1.5/2.0 Flash LLM        │  │ • 9 Normalized Tables    │
│ • Multimodal Biomarker Report OCR        │  │ • Khulna Seed Dataset    │
│ • Drug Contraindication Safety Matrix    │  │ • B-Tree Query Indexes   │
└──────────────────────────────────────────┘  └──────────────────────────┘
```

---

## 🗄️ Relational Database Summary (9 Normalized Tables)

1. `users`: Patient accounts, bcrypt password hash, demographic vitals, emergency contacts, JSONB allergies.
2. `doctors`: Verified BMDC specialists in Khulna with qualifications, visiting schedules, chambers, fees, and GPS coordinates.
3. `hospitals`: Khulna healthcare facilities (KMCH, Gazi Medical, Sheikh Abu Naser, City Medical) with ICU bed status and emergency hotlines.
4. `ambulances`: 24/7 emergency medical transport fleets categorized by life-support capability (ICU, BLS, Oxygen, Ventilator).
5. `appointments`: Sequential chamber serial reservations with calculated estimated arrival times.
6. `medicines`: Commercial pharmaceuticals marketed in Bangladesh (Square, Beximco, Incepta) with generic names and pricing.
7. `drug_interactions`: Pharmacological pairwise contraindication matrix with severity indicators.
8. `bmi_logs`: Longitudinal anthropometric records for patient vitals tracking.
9. `health_activities`: Unified chronological patient medical activity timeline.

---

## 🤖 AI Integration & Safety Architecture
- **Why AI Is Needed:** Addresses critical health literacy gaps by helping patients understand their symptoms and medical records before stepping into a clinic. It reduces the high rate of mismatched specialist appointments, translates dense clinical and laboratory reports into clear, everyday language, and equips patients with structured, actionable checklists to maximize their doctor consultations.

- **Model Selection:** Powered by Google Gemini 1.5/2.0 Flash via the official @google/genai SDK. This model was selected specifically for its ultra-low latency, reliable native structured JSON schema enforcement for deterministic routing, and native multimodal capabilities required to parse uploaded lab reports, prescriptions, and diagnostic images.

- **Two-Stage Safety & Triage Architecture:**

  - **Stage 1 — Deterministic Red-Flag Interception (Under 50 ms):** Before any data leaves the application layer, a local, deterministic regular-expression and keyword filter scans the input for immediate life-threatening emergencies, including cardiac arrest, acute stroke symptoms, severe respiratory distress, and uncontrolled hemorrhage. If a red flag is detected, all generative AI calls are immediately suppressed and the user is routed directly to emergency services (999) with urgent care instructions.

  - **Stage 2 — Contextual Clinical Triage & Synthesis (~1.0 s):** For non-critical inputs, scrubbed and sanitized patient descriptions and attachments are processed by Gemini Flash. The model evaluates clinical urgency levels, maps symptoms to the most appropriate medical discipline, explains the underlying reasoning in accessible plain language, and generates three targeted, high-value questions for the patient to ask during their appointment.

  - **Zero-Hallucination Database Grounding:** To eliminate the risk of fabricated credentials or nonexistent specialists, the AI never generates doctor names directly. Instead, its predicted medical specialty is strictly cross-referenced and validated against verified BMDC-registered (Bangladesh Medical & Dental Council) practitioners stored within the relational PostgreSQL database, ensuring users are only matched with real, licensed physicians.

---

## 📅 Development Planning & Weekly Roadmap (Weeks 06–11)

> **Completed Foundations:** Backend Week 06 Core Implementation (Express server, PostgreSQL/Supabase 9-table DDL with CHECK validations & RBAC, JWT/bcryptjs Auth with session revocation, Doctors, Hospitals, Ambulances, Appointments serial queue, Medicines & Drug Interactions, BMI APIs, `73/73` passing tests, and Postman collection) and **Week 07 Frontend Development & Integration** (React 18 + Vite 6 + Tailwind CSS SPA across all public, protected, and Admin RBAC routes connected to live Supabase-backed APIs, Leaflet Khulna map, Recharts BMI curve, 100–120 BPM CPR metronome, SVG Body Map, `<50ms` emergency red-flag takeover, responsive `390px`/`768px`/`1440px` layouts, and `12/12` passing frontend verification tests).

| Week | Sprint Focus | Modules & Deliverables | Primary Leads |
| :---: | :--- | :--- | :--- |
| **Week 06** | **Core Directories & Auth/ER UI** | Backend Doctor/Hospital/Ambulance filtering APIs (Days 07–09); Frontend Login, Signup, Profile & Emergency ER pages (Days 04–06). | Indrojit, Sristy, Jannatun |
| **Week 07** | **Maps, Booking & Dashboard** | Sequential Chamber Serial Booking API (`POST /api/appointments`, Day 10); Leaflet.js Khulna map, Doctor Directory, Serial Modal & Dashboard (Days 07–10). | Sristy & Indrojit |
| **Week 08** | **Gemini AI & Safety Rules** | Google Gemini API (`@google/genai`) + `<50ms` Red-Flag Regex Guard (`POST /api/symptoms/analyze`, Days 11–12); SVG Body Map, Triage UI & 999 Modal (Days 11–14). | Towfiq, Indrojit, Sristy |
| **Week 09** | **Diagnostics, CPR, Pharma & BMI** | First-Aid API, `multer` + Gemini Vision Lab OCR, BD Medicine seed & Interaction Matrix, BMI API; CPR Metronome, Recharts & Admin panel (Days 13–20). | All 4 Members |
| **Week 10** | **Testing, Safety & QA Audit** | `node --test` + `supertest` + Postman suites, latency checks (`<300ms` REST), 360px–4K responsive & WCAG 2.1 AA contrast audit, offline fallback QA. | All 4 Members |
| **Week 11** | **Cloud Deployment & Demo** | Production Supabase PostgreSQL seeding, Render Express deployment, Vercel React SPA deployment, final docs & presentation rehearsal. | Indrojit & All |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+ or v20+)
- npm (v9+)
- PostgreSQL / Supabase instance (optional; in-memory fallback enabled for offline testing)

### Environment Configuration (`backend/.env`)
Copy [`backend/.env.example`](./backend/.env.example) to `backend/.env` and configure:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mednex
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key-here
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
GEMINI_API_KEY=your-gemini-api-key-here
```

### Setup & Execution
```bash
# 1. Clone repository
git clone https://github.com/indro75/cse4104-7f-t01-MedNex.git
cd cse4104-7f-t01-MedNex

# 2. Setup and run backend
cd backend
npm install
npm run db:init     # Initialize 9 PostgreSQL tables
npm run db:seed     # Seed Khulna healthcare facilities & BMDC specialists
npm run dev         # Starts Express server on http://localhost:5000

# 3. Run automated tests
npm test            # Backend unit & API tests
npm --prefix ../frontend test   # Frontend verification tests

# 4. Setup and run frontend
cd ../frontend
npm install
npm run dev         # Starts Vite client on http://localhost:5173
```
