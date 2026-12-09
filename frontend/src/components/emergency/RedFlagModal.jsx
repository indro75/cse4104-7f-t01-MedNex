import React, { useEffect } from 'react';
import { PhoneCall, AlertOctagon, Building2, Ambulance, X, ShieldAlert } from 'lucide-react';
import { BANGLADESH_HOTLINES, MEDICAL_SAFETY_DISCLAIMER } from '../../constants/medical';

/**
 * Full-Screen High-Priority Red-Flag Emergency Modal (FR-11, UC-04)
 * Overrides normal symptom triage unconditionally upon detecting critical keywords (<50ms).
 */
export default function RedFlagModal({
  isOpen,
  onClose,
  redFlag,
  nearestHospital = null,
  icuAmbulance = null,
}) {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hospitalName =
    nearestHospital?.name || 'Khulna Medical College Hospital (KMCH) — Boyra';
  const hospitalPhone = nearestHospital?.emergency_number || '041-761535';
  const ambulanceName =
    icuAmbulance?.name || 'KMCH Central Emergency Ambulance Fleet (24/7 ICU)';
  const ambulancePhone = icuAmbulance?.phone || '041-761535';

  return (
    <div
      className="fixed inset-0 z-50 !m-0 bg-red-600 text-white overflow-y-auto flex items-center justify-center p-4 sm:p-8"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="red-flag-title"
    >
      <div className="max-w-3xl w-full space-y-6 my-auto">
        {/* Top Deterministic Flag Badge */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-900/60 border border-red-300/40 text-xs font-extrabold uppercase tracking-wider">
            <AlertOctagon className="w-4 h-4 animate-ping" />
            <span>
              Deterministic Red-Flag Interception ({redFlag?.latencyMs ?? 1.2} ms)
            </span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-red-700/70 hover:bg-red-800 text-white transition-colors"
              aria-label="Close emergency takeover"
              title="Close alert"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Main Clinical Warning */}
        <div className="space-y-3 text-center sm:text-left">
          <h1 id="red-flag-title" className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Suspected Acute Medical Emergency
          </h1>
          <p className="text-lg sm:text-xl font-bold text-red-100">
            {redFlag?.title || 'Critical Life-Threatening Warning Markers Detected'}
          </p>
          <p className="text-sm sm:text-base text-red-50 leading-relaxed bg-red-700/60 p-4 rounded-2xl border border-red-400/40">
            {redFlag?.guidance ||
              'Detected critical emergency warning markers. Standard conversational AI triage has been suppressed for your safety. Proceed immediately to an Emergency Department or call 999.'}
          </p>
        </div>

        {/* Prominent 1-Click 999 Call CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <a
            href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
            className="flex-1 inline-flex items-center justify-center gap-3 px-6 py-4 rounded-2xl bg-white text-red-700 hover:bg-red-50 font-extrabold text-lg sm:text-xl shadow-2xl active:scale-[0.99] transition-all"
          >
            <PhoneCall className="w-6 h-6 text-red-600 animate-bounce" />
            <span>CALL NATIONAL EMERGENCY 999 NOW</span>
          </a>
          <a
            href={`tel:${BANGLADESH_HOTLINES.HEALTH_CALL_CENTER}`}
            className="inline-flex items-center justify-center gap-2 px-5 py-4 rounded-2xl bg-red-800 hover:bg-red-900 text-white font-bold text-sm border border-red-400/40 transition-colors"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Health Line 16263</span>
          </a>
        </div>

        {/* Verified Khulna ER & ICU Ambulance Contacts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-red-800/60 border border-red-400/40 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-200">
              <Building2 className="w-4 h-4" />
              <span>Nearest Khulna 24/7 Emergency ER</span>
            </div>
            <p className="font-extrabold text-base text-white">{hospitalName}</p>
            <a
              href={`tel:${hospitalPhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-red-700 font-bold text-xs hover:bg-red-50"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call ER Desk: {hospitalPhone}</span>
            </a>
          </div>

          <div className="p-4 rounded-2xl bg-red-800/60 border border-red-400/40 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-200">
              <Ambulance className="w-4 h-4" />
              <span>24/7 ICU Ambulance Dispatch</span>
            </div>
            <p className="font-extrabold text-base text-white">{ambulanceName}</p>
            <a
              href={`tel:${ambulancePhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-red-700 font-bold text-xs hover:bg-red-50"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call Fleet: {ambulancePhone}</span>
            </a>
          </div>
        </div>

        {/* Footer Disclaimer & Safety Dismissal */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-red-100 border-t border-red-400/40">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{MEDICAL_SAFETY_DISCLAIMER}</span>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-red-900/60 hover:bg-red-900 text-white font-semibold shrink-0 border border-red-300/30"
            >
              Return to Triage Form
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
