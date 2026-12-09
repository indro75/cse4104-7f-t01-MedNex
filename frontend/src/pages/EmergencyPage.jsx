import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  PhoneCall,
  Ambulance,
  Building2,
  MapPin,
  Bed,
  Clock,
  HeartPulse,
  ShieldCheck,
  Flame,
  Wind,
  Activity,
  Map as MapIcon,
  ArrowRight,
} from 'lucide-react';
import { ambulanceService } from '../services/ambulanceService';
import { hospitalService } from '../services/hospitalService';
import { BANGLADESH_HOTLINES, KHULNA_PRIMARY_HOSPITALS } from '../constants/medical';
import { Badge, Button, Card, Select, SkeletonCard } from '../components/common';
import KhulnaMap from '../components/maps/KhulnaMap';

export default function EmergencyPage() {
  const [ambulances, setAmbulances] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [ambType, setAmbType] = useState('');
  const [ventilatorOnly, setVentilatorOnly] = useState(false);
  const [icuHospitalOnly, setIcuHospitalOnly] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const loadEmergencyData = useCallback(async () => {
    setLoading(true);
    const [ambRes, hospRes] = await Promise.all([
      ambulanceService.listAmbulances({
        type: ambType || undefined,
        has_ventilator: ventilatorOnly ? 'true' : undefined,
      }),
      hospitalService.listHospitals({
        has_icu: icuHospitalOnly ? 'true' : undefined,
      }),
    ]);

    if (ambRes.success && Array.isArray(ambRes.data?.ambulances)) {
      setAmbulances(ambRes.data.ambulances);
    }

    if (hospRes.success && Array.isArray(hospRes.data?.hospitals)) {
      setHospitals(hospRes.data.hospitals);
    } else {
      setHospitals(KHULNA_PRIMARY_HOSPITALS);
    }
    setLoading(false);
  }, [ambType, ventilatorOnly, icuHospitalOnly]);

  useEffect(() => {
    loadEmergencyData();
  }, [loadEmergencyData]);

  const hospitalMarkers = hospitals.map((h) => ({
    id: h.id,
    title: h.name,
    subtitle: `${h.type} • ${h.total_beds} Beds${h.has_icu ? ' • 24/7 ICU' : ''}`,
    area: h.area,
    phone: h.emergency_number,
    latitude: h.latitude,
    longitude: h.longitude,
    pinType: 'hospital',
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Top Emergency 999 Banner (FR-24) */}
      <div className="rounded-3xl bg-gradient-to-r from-red-700 via-red-600 to-rose-700 text-white p-6 sm:p-8 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold uppercase tracking-wider">
            <Flame className="w-4 h-4 animate-pulse" />
            <span>24/7 Emergency Dispatch & Khulna ER Network</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Bangladesh National Emergency: 999
          </h1>
          <p className="text-sm text-red-100 leading-relaxed">
            Direct single-tap dialing to the 999 National Emergency Service, Shasthya Batayan (16263), and verified 24/7 ICU/Oxygen ambulance fleets across Khulna Division.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
          <a
            href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-white text-red-700 hover:bg-red-50 font-extrabold text-base shadow-lg active:scale-95 transition-all"
          >
            <PhoneCall className="w-5 h-5 text-red-600 animate-bounce" />
            <span>Tap to Call 999</span>
          </a>
          <a
            href={`tel:${BANGLADESH_HOTLINES.HEALTH_CALL_CENTER}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-red-900/60 hover:bg-red-900 text-white font-bold text-sm border border-red-300/30 transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Health Line 16263</span>
          </a>
        </div>
      </div>

      {/* Quick First Aid & CPR Link */}
      <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-600 text-white shrink-0">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-sm sm:text-base">
              Waiting for an Ambulance? Open Offline First Aid & 110 BPM CPR Guide
            </h2>
            <p className="text-xs text-slate-600">
              Step-by-step protocols for burns, bleeding, choking, snakebites, plus interactive Web Audio CPR metronome.
            </p>
          </div>
        </div>
        <Link to="/first-aid" className="shrink-0">
          <Button variant="emergency" size="sm" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
            Open First Aid & CPR
          </Button>
        </Link>
      </div>

      {/* 1. 24/7 KHULNA AMBULANCE DIRECTORY (FR-25, FR-26, FR-27) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Ambulance className="w-6 h-6 text-red-600" />
              <span>Verified 24/7 Khulna Ambulance Fleets</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Filter by life-support equipment (ICU, BLS, Neonatal ICU, Oxygen, Portable Ventilator).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Select
              value={ambType}
              onChange={(e) => setAmbType(e.target.value)}
              options={[
                { value: '', label: 'All Ambulance Tiers' },
                { value: 'ICU', label: 'ICU Ambulance' },
                { value: 'Standard BLS', label: 'Standard BLS' },
                { value: 'Neonatal ICU', label: 'Neonatal ICU' },
              ]}
              placeholder=""
              className="w-44"
            />
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={ventilatorOnly}
                onChange={(e) => setVentilatorOnly(e.target.checked)}
                className="rounded border-slate-300 text-red-600 focus:ring-red-500"
              />
              <span>Ventilator Equipped</span>
            </label>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : ambulances.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
            No ambulances match the selected filters.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ambulances.map((amb) => (
              <Card
                key={amb.id}
                statusAccent="emergency"
                title={amb.name}
                subtitle={amb.base_location}
                badge={
                  <Badge variant={amb.type.includes('ICU') ? 'emergency' : 'primary'} size="xs">
                    {amb.type}
                  </Badge>
                }
                footer={
                  <div className="flex items-center justify-between w-full gap-2">
                    <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      ETA: {amb.estimated_response_time}
                    </span>
                    <a
                      href={`tel:${amb.phone}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-xs"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call {amb.phone}</span>
                    </a>
                  </div>
                }
              >
                <div className="space-y-3 text-xs text-slate-600">
                  <p>
                    <strong>Coverage:</strong> {amb.coverage_area}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {amb.available_24_7 && (
                      <Badge variant="success" size="xs">
                        24/7 Active
                      </Badge>
                    )}
                    {amb.has_oxygen && (
                      <Badge variant="teal" size="xs" icon={<Wind className="w-3 h-3" />}>
                        Oxygen Cylinder
                      </Badge>
                    )}
                    {amb.has_ventilator && (
                      <Badge variant="critical" size="xs" icon={<Activity className="w-3 h-3" />}>
                        Portable Ventilator
                      </Badge>
                    )}
                  </div>
                  {amb.alternate_phone && (
                    <p className="text-[11px] text-slate-500">
                      Backup Hotline:{' '}
                      <a href={`tel:${amb.alternate_phone}`} className="font-bold text-red-600 underline">
                        {amb.alternate_phone}
                      </a>
                    </p>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* 2. KHULNA 24/7 HOSPITALS & EMERGENCY DEPARTMENTS (FR-28) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-teal-600" />
              <span>Khulna 24/7 Hospital Emergency Wards</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified regional medical centers (KMCH, Sheikh Abu Naser, Gazi Medical, City Medical & Sadar).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={icuHospitalOnly}
                onChange={(e) => setIcuHospitalOnly(e.target.checked)}
                className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span>24/7 ICU Equipped Only</span>
            </label>
            <Button
              variant={showMap ? 'teal' : 'outline'}
              size="sm"
              icon={<MapIcon className="w-4 h-4" />}
              onClick={() => setShowMap(!showMap)}
            >
              {showMap ? 'Hide ER Map' : 'Show ER Leaflet Map'}
            </Button>
          </div>
        </div>

        {showMap && <KhulnaMap markers={hospitalMarkers} height="400px" />}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitals.map((h) => (
            <div
              key={h.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-2xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900">{h.name}</h3>
                    <p className="text-xs text-slate-500">{h.type}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {h.has_icu && (
                      <Badge variant="success" size="xs">
                        ICU
                      </Badge>
                    )}
                    {h.has_emergency_ward && (
                      <Badge variant="emergency" size="xs">
                        24/7 ER
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    <span>{h.address || `${h.area}, Khulna`}</span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Bed className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>Capacity: {h.total_beds} Beds</span>
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={`tel:${h.emergency_number}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-xs"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Emergency: {h.emergency_number}</span>
                </a>
                {h.reception_number && (
                  <a
                    href={`tel:${h.reception_number}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Reception: {h.reception_number}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
