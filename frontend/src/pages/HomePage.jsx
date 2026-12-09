import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  HeartPulse,
  Activity,
  Stethoscope,
  Ambulance,
  FileText,
  Pill,
  Scale,
  PhoneCall,
  CheckCircle2,
  ArrowRight,
  Server,
  RefreshCw,
  Building2,
  Sparkles,
  ChevronRight,
  Flame,
  Bed,
  LogIn,
} from 'lucide-react';
import {
  CORE_PLATFORM_FEATURES,
  BANGLADESH_HOTLINES,
  KHULNA_PRIMARY_HOSPITALS,
} from '../constants/medical';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { hospitalService } from '../services/hospitalService';
import { healthService } from '../services/healthService';
import { SkeletonCard } from '../components/common';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const { systemHealth, refreshHealth } = useHealth();

  const [hospitals, setHospitals] = useState([]);
  const [loadingHospitals, setLoadingHospitals] = useState(true);
  const [registryStats, setRegistryStats] = useState(null);

  useEffect(() => {
    let active = true;
    async function fetchHomeData() {
      setLoadingHospitals(true);
      const [hospRes, seedRes] = await Promise.all([
        hospitalService.listEmergencyHospitals(),
        healthService.getSeedStatus(),
      ]);

      if (!active) return;

      if (hospRes.success && Array.isArray(hospRes.data?.hospitals) && hospRes.data.hospitals.length > 0) {
        setHospitals(hospRes.data.hospitals.slice(0, 4));
      } else {
        setHospitals(KHULNA_PRIMARY_HOSPITALS);
      }

      if (seedRes.success && seedRes.data?.registry) {
        setRegistryStats(seedRes.data.registry);
      }
      setLoadingHospitals(false);
    }

    fetchHomeData();
    return () => {
      active = false;
    };
  }, []);

  const renderFeatureIcon = (iconName) => {
    switch (iconName) {
      case 'Activity':
        return <Activity className="w-6 h-6" />;
      case 'Stethoscope':
        return <Stethoscope className="w-6 h-6" />;
      case 'Ambulance':
        return <Ambulance className="w-6 h-6" />;
      case 'HeartPulse':
        return <HeartPulse className="w-6 h-6" />;
      case 'FileText':
        return <FileText className="w-6 h-6" />;
      case 'Pill':
        return <Pill className="w-6 h-6" />;
      case 'Scale':
        return <Scale className="w-6 h-6" />;
      default:
        return <Activity className="w-6 h-6" />;
    }
  };

  return (
    <div className="space-y-14 py-6 sm:py-10">
      {/* 1. HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 text-white overflow-hidden shadow-2xl p-6 sm:p-12 lg:p-14">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-sky-500/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Clinical Triage Platform • Khulna Division</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Understand Your Symptoms.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-teal-300">
                  Find the Right Care.
                </span>
              </h1>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl">
                MedNex bridges healthcare accessibility across Bangladesh—combining AI symptom triage, BMDC-verified Khulna doctor booking, lab report translation, Bangladeshi medicine checks, and 24/7 emergency dispatch.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/symptom-checker"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-teal-500 hover:from-sky-600 hover:to-teal-600 text-white font-bold text-sm shadow-lg shadow-sky-500/25 transition-all hover:-translate-y-0.5"
                >
                  <Activity className="w-4 h-4" />
                  <span>Start Symptom Triage</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/doctors"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm border border-white/20 transition-all"
                >
                  <Stethoscope className="w-4 h-4 text-sky-400" />
                  <span>Find Khulna Doctors</span>
                </Link>

                {isAuthenticated ? (
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-teal-600/80 hover:bg-teal-600 text-white font-bold text-sm border border-teal-400/30 transition-all"
                  >
                    <span>Open Dashboard ({user?.name?.split(' ')[0]})</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all"
                  >
                    <LogIn className="w-4 h-4 text-teal-300" />
                    <span>Sign In / Demo</span>
                  </Link>
                )}

                <a
                  href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-sm shadow-md transition-all"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Call 999</span>
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span>Zero-Hallucination BMDC Registry</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span>&lt; 50ms Emergency Red-Flag Trigger</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" />
                  <span>JWT Auth & Postgres Persistence</span>
                </div>
              </div>
            </div>

            {/* Right Column: Live Backend & Registry Monitor */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-slate-800/90 border border-slate-700/80 p-5 shadow-xl backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-700">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-sky-400" />
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-200">
                      Live Backend & Registry Monitor
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={refreshHealth}
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                    title="Refresh diagnostics"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${systemHealth.loading ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60">
                    <span className="text-slate-400">Backend REST API</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          systemHealth.healthy ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
                        }`}
                      />
                      <span
                        className={`font-semibold ${
                          systemHealth.healthy ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {systemHealth.healthy ? 'API Live (Port 5000)' : systemHealth.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60">
                    <span className="text-slate-400">Database Engine</span>
                    <span className="font-semibold text-sky-400">
                      {systemHealth.databaseDetails?.engine || 'PostgreSQL / Supabase'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60">
                    <span className="text-slate-400">Verified Khulna Registry</span>
                    <span className="text-slate-200 font-semibold">
                      {registryStats
                        ? `${registryStats.totalDoctors} Docs • ${registryStats.totalHospitals} Hosp • ${registryStats.totalMedicines} Meds`
                        : '13 Docs • 8 Hosp • 12 Meds'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60">
                    <span className="text-slate-400">Emergency Protocol</span>
                    <span className="font-bold text-red-400">999 Immediate Intercept</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-teal-950/60 border border-teal-800/60 text-[11px] text-teal-100 space-y-1.5">
                  <div className="font-bold text-white flex items-center justify-between">
                    <span>Frontend Integration Status</span>
                    <span className="bg-emerald-500/30 text-emerald-300 px-2 py-0.5 rounded-full text-[10px]">
                      Connected
                    </span>
                  </div>
                  <p className="text-teal-200/80 leading-normal">
                    All core healthcare pages, JWT auth flows, Leaflet maps, Recharts vitals & Admin audit panel connected to Week 06 Express REST APIs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EMERGENCY RED-FLAG WARNING STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white p-4 sm:p-5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <Flame className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="font-extrabold text-sm sm:text-base tracking-wide flex items-center gap-2">
                <span>Suspected Acute Medical Emergency?</span>
                <span className="text-[10px] uppercase font-bold bg-white text-red-700 px-2 py-0.5 rounded-full">
                  Red-Flag Warning
                </span>
              </h2>
              <p className="text-xs text-red-100 mt-0.5">
                Crushing chest pain, sudden paralysis, severe breathing difficulty, or heavy trauma requires immediate emergency care.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-red-700 hover:bg-red-50 font-extrabold text-sm shadow-md active:scale-95 transition-all"
            >
              <PhoneCall className="w-4 h-4 text-red-600" />
              <span>Dial 999 Now</span>
            </a>
            <Link
              to="/emergency"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-red-800/50 hover:bg-red-800 text-white font-semibold text-xs border border-red-400/40 transition-colors"
            >
              <span>Khulna ERs</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. CORE PLATFORM FEATURES (7 PILLARS) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
            Comprehensive Healthcare Suite
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            7 Integrated Clinical & Navigation Modules
          </h2>
          <p className="text-sm text-slate-500">
            All modules dynamically connected to verified Khulna medical registries and clinical safety protocols.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {CORE_PLATFORM_FEATURES.map((feature) => (
            <Link
              key={feature.id}
              to={feature.path}
              className="group rounded-2xl bg-white border border-slate-200/90 p-6 shadow-xs hover:shadow-md hover:border-sky-300 transition-all duration-200 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 group-hover:bg-sky-600 group-hover:text-white transition-all duration-200 shadow-xs">
                    {renderFeatureIcon(feature.icon)}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    {feature.badge}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-sky-600 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {feature.status}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-sky-600 group-hover:translate-x-0.5 transition-transform">
                  <span>Open Module</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. DYNAMIC KHULNA REGIONAL HOSPITAL NETWORK (Loaded from GET /api/hospitals/emergency) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200 mb-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>Khulna Regional Medical Network</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Verified 24/7 Emergency & ICU Hospitals
            </h2>
          </div>
          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 hover:text-sky-800"
          >
            <span>View All Hospitals & 24/7 Ambulances</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loadingHospitals ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {hospitals.map((hosp) => (
              <div
                key={hosp.id}
                className="rounded-xl bg-white border border-slate-200 p-4 shadow-2xs hover:shadow-sm transition-all space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs">
                    <Building2 className="w-4 h-4" />
                  </div>
                  {hosp.has_icu && (
                    <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                      24/7 ICU
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{hosp.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{hosp.area}, Khulna</p>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-2">
                    <span className="flex items-center gap-1">
                      <Bed className="w-3 h-3 text-slate-400" />
                      {hosp.total_beds} Beds
                    </span>
                    <span>•</span>
                    <span className="truncate">{hosp.type}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <a
                    href={`tel:${hosp.emergency_number}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>ER: {hosp.emergency_number}</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
