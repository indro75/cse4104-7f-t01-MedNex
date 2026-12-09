/**
 * MedNex Platform Constants & Medical Clinical Tenets
 * Course: CSE 4104 - Software Development III
 * Primary Deployment Hub: Khulna Division, Bangladesh
 */

export const MEDICAL_SAFETY_DISCLAIMER =
  "MedNex serves as an initial assistance and informational tool. It does not replace professional medical consultation, provide clinical diagnoses, or prescribe medication. In life-threatening emergencies, dial 999 or proceed immediately to the nearest hospital emergency room.";

export const BANGLADESH_HOTLINES = {
  NATIONAL_EMERGENCY: "999",
  HEALTH_CALL_CENTER: "16263",
  AMBULANCE_DIRECT: "999",
  DISASTER_ALERTS: "1090",
};

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const GENDERS = ['Male', 'Female', 'Other'];
export const KHULNA_AREAS = ['Boyra', 'Sonadanga', 'Sadar', 'Gollamari', 'Khalishpur', 'Daulatpur'];

/**
 * Offline fallback hospital contacts aligned with verified Khulna registry (NFR-16)
 */
export const KHULNA_PRIMARY_HOSPITALS = [
  {
    id: "hosp-kmch",
    name: "Khulna Medical College Hospital (KMCH)",
    area: "Boyra",
    emergency_number: "041-761535",
    reception_number: "041-760350",
    has_icu: true,
    has_emergency_ward: true,
    ambulance_available: true,
    total_beds: 500,
    type: "Government Hospital",
    latitude: 22.845,
    longitude: 89.54,
  },
  {
    id: "hosp-sheikh-abu-naser",
    name: "Shaheed Sheikh Abu Naser Specialized Hospital",
    area: "Boyra",
    emergency_number: "041-769555",
    reception_number: "041-769550",
    has_icu: true,
    has_emergency_ward: true,
    ambulance_available: true,
    total_beds: 250,
    type: "Specialized Institute",
    latitude: 22.852,
    longitude: 89.535,
  },
  {
    id: "hosp-gazi-med",
    name: "Gazi Medical College Hospital",
    area: "Sonadanga",
    emergency_number: "041-731210",
    reception_number: "041-731211",
    has_icu: true,
    has_emergency_ward: true,
    ambulance_available: true,
    total_beds: 350,
    type: "Private Medical College & Hospital",
    latitude: 22.822,
    longitude: 89.548,
  },
  {
    id: "hosp-city-med",
    name: "Khulna City Medical College & Hospital",
    area: "Sonadanga",
    emergency_number: "041-2830101",
    reception_number: "041-2830102",
    has_icu: true,
    has_emergency_ward: true,
    ambulance_available: true,
    total_beds: 250,
    type: "Private Medical College & Hospital",
    latitude: 22.818,
    longitude: 89.552,
  },
];

export const CORE_PLATFORM_FEATURES = [
  {
    id: "symptom-checker",
    title: "AI Symptom Checker & Triage",
    badge: "NLP + Red-Flag <50ms",
    description:
      "Describe symptoms in plain text or tap the SVG anatomical body map. Instant <50ms red-flag detection and specialty routing.",
    icon: "Activity",
    path: "/symptom-checker",
    color: "from-sky-500 to-blue-600",
    status: "Live Interactive Triage",
  },
  {
    id: "doctor-directory",
    title: "Verified Khulna Doctors",
    badge: "BMDC Verified",
    description:
      "Search verified Khulna physicians by specialty, fee, and locality on List or Leaflet Map. Reserve chamber serials online.",
    icon: "Stethoscope",
    path: "/doctors",
    color: "from-blue-600 to-indigo-600",
    status: "REST API + Leaflet Map",
  },
  {
    id: "emergency-ambulance",
    title: "Ambulance & 999 Hotline",
    badge: "24/7 Verified Fleet",
    description:
      "Single-tap emergency dialer for national 999 hotline and direct telephonic routing to ICU, BLS, and Oxygen ambulances in Khulna.",
    icon: "Ambulance",
    path: "/emergency",
    color: "from-red-500 to-rose-600",
    status: "Live 24/7 ER Directory",
  },
  {
    id: "first-aid",
    title: "Clinical First Aid & CPR",
    badge: "Acoustic CPR 100-120 BPM",
    description:
      "Step-by-step first-aid protocols with DOs and DON'Ts for burns, bleeding, choking, and snakebites, plus interactive audio CPR metronome.",
    icon: "HeartPulse",
    path: "/first-aid",
    color: "from-rose-500 to-pink-600",
    status: "Offline-Ready Web Audio",
  },
  {
    id: "report-analyzer",
    title: "Diagnostic Report Analyzer",
    badge: "Biomarker Parser",
    description:
      "Upload lab reports (CBC, Lipid, LFT) or test presets. Translates numerical values into plain-language summaries and doctor questions.",
    icon: "FileText",
    path: "/report-analyzer",
    color: "from-emerald-500 to-teal-600",
    status: "4 Clinical Sample Presets",
  },
  {
    id: "medicine-safety",
    title: "Medicine & Interaction Guide",
    badge: "Bangladeshi Catalog",
    description:
      "Search Bangladeshi medicines (Napa, Seclo, Monas, Ciprocin) with BDT pricing and screen concurrent pairs for drug interactions.",
    icon: "Pill",
    path: "/medicines",
    color: "from-teal-500 to-cyan-600",
    status: "Live Pharma Matrix API",
  },
  {
    id: "fitness-vitals",
    title: "BMI & Longitudinal Vitals",
    badge: "WHO Standards",
    description:
      "Calculate Body Mass Index (BMI), BMR, and hydration targets. Visualize longitudinal weight curves with Recharts and export JSON.",
    icon: "Scale",
    path: "/fitness",
    color: "from-violet-500 to-purple-600",
    status: "Recharts + History API",
  },
];

export const PAIN_SEVERITY_BANDS = [
  { min: 1, max: 3, label: 'Mild Pain', color: 'bg-emerald-500 text-emerald-800 bg-emerald-100 border-emerald-300' },
  { min: 4, max: 6, label: 'Moderate Pain', color: 'bg-amber-500 text-amber-900 bg-amber-100 border-amber-300' },
  { min: 7, max: 8, label: 'Severe Pain', color: 'bg-orange-500 text-orange-900 bg-orange-100 border-orange-300' },
  { min: 9, max: 10, label: 'Critical / Excruciating', color: 'bg-red-600 text-red-900 bg-red-100 border-red-300' },
];

export function getPainSeverityInfo(score) {
  const num = Number(score);
  return (
    PAIN_SEVERITY_BANDS.find((b) => num >= b.min && num <= b.max) || {
      label: 'Unspecified',
      color: 'bg-slate-500 text-slate-800 bg-slate-100 border-slate-300',
    }
  );
}
