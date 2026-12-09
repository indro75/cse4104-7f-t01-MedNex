import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Sparkles,
  Stethoscope,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  CalendarPlus,
  HelpCircle,
  MapPin,
} from 'lucide-react';
import { evaluateSymptomsLocally, detectRedFlagEmergency } from '../services/triageService';
import { doctorService } from '../services/doctorService';
import { hospitalService } from '../services/hospitalService';
import { ambulanceService } from '../services/ambulanceService';
import { useHealth } from '../context/HealthContext';
import { MEDICAL_SAFETY_DISCLAIMER } from '../constants/medical';
import {
  Badge,
  Button,
  Card,
  Select,
  Textarea,
  RangeSlider,
  Alert,
} from '../components/common';
import AnatomicalBodyMap from '../components/triage/AnatomicalBodyMap';
import RedFlagModal from '../components/emergency/RedFlagModal';
import BookingModal from '../components/doctors/BookingModal';

const QUICK_SYMPTOM_CHIPS = [
  'Persistent dull pain in lower abdomen for 3 days with mild nausea',
  'Occasional palpitations and mild chest tightness after walking',
  'Dry allergic cough and wheezing at night for 5 days',
  'Severe migraine headache with light sensitivity',
  'Crushing chest pain radiating to left arm and jaw with severe sweating',
];

export default function SymptomCheckerPage() {
  const { logHealthActivity } = useHealth();

  const [symptomsText, setSymptomsText] = useState('');
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [duration, setDuration] = useState('1-3 days');
  const [painSeverity, setPainSeverity] = useState(5);
  const [error, setError] = useState(null);

  const [triageResult, setTriageResult] = useState(null);
  const [matchedDoctors, setMatchedDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(false);

  const [redFlagState, setRedFlagState] = useState(null);
  const [nearestHospital, setNearestHospital] = useState(null);
  const [icuAmbulance, setIcuAmbulance] = useState(null);
  const [bookingDoctor, setBookingDoctor] = useState(null);

  // Preload verified nearest ER & ICU Ambulance for instant Red-Flag display
  useEffect(() => {
    async function preloadEmergencyContacts() {
      const [hRes, aRes] = await Promise.all([
        hospitalService.listEmergencyHospitals(),
        ambulanceService.listAmbulances({ type: 'ICU' }),
      ]);
      if (hRes.success && hRes.data?.hospitals?.length > 0) {
        setNearestHospital(hRes.data.hospitals[0]);
      }
      if (aRes.success && aRes.data?.ambulances?.length > 0) {
        setIcuAmbulance(aRes.data.ambulances[0]);
      }
    }
    preloadEmergencyContacts();
  }, []);

  const toggleRegion = (region) => {
    setSelectedRegions((prev) =>
      prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region]
    );
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError(null);

    if (!symptomsText.trim() && selectedRegions.length === 0) {
      setError('Please describe your symptoms or select at least one region on the Body Map.');
      return;
    }

    // 1. Deterministic <50ms Red-Flag Check (FR-11, UC-04)
    const rfCheck = detectRedFlagEmergency(symptomsText, painSeverity);
    if (rfCheck.isEmergency) {
      setRedFlagState(rfCheck);
      setTriageResult(null);
      logHealthActivity({
        type: 'emergency_intercept',
        title: `Red-Flag 999 Intercept Triggered (${rfCheck.latencyMs}ms)`,
        summary: rfCheck.title,
        tag: '999 Emergency',
        severity: 'emergency',
      });
      return;
    }

    // 2. Specialty Triage Classification (FR-10, FR-12)
    const evaluation = evaluateSymptomsLocally({
      symptomsText,
      bodyRegions: selectedRegions,
      duration,
      painSeverity,
    });

    setTriageResult(evaluation);
    logHealthActivity({
      type: 'symptom_triage',
      title: `Symptom Triage: ${evaluation.recommendedSpecialty}`,
      summary: `Pain ${painSeverity}/10 (${duration}) • ${evaluation.urgency}.`,
      tag: evaluation.recommendedSpecialty,
      severity: Number(painSeverity) >= 7 ? 'critical' : 'primary',
    });

    // 3. Dynamically query verified Khulna specialists matching recommended specialty
    setLoadingDoctors(true);
    const docRes = await doctorService.listDoctors({
      specialty: evaluation.recommendedSpecialty,
    });
    if (docRes.success && Array.isArray(docRes.data?.doctors)) {
      setMatchedDoctors(docRes.data.doctors);
    } else {
      setMatchedDoctors([]);
    }
    setLoadingDoctors(false);
  };

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="primary" size="xs" icon={<Sparkles className="w-3 h-3" />}>
              FR-07 to FR-12 • Interactive Triage
            </Badge>
            <Badge variant="emergency" size="xs">
              &lt; 50ms Red-Flag Interceptor
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            AI Symptom Evaluation & Clinical Triage
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Combine free-text symptom input, SVG body map selection, and pain severity to find the right Khulna specialist.
          </p>
        </div>
      </div>

      {/* Main Intake Grid: Left Form (7 cols) + Right SVG Body Map (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <Card
            title="Describe Your Symptoms"
            subtitle="Phase 1 deterministic safety check executes before specialty routing"
            icon={<Activity className="w-5 h-5 text-sky-600" />}
          >
            <form onSubmit={handleAnalyze} className="space-y-5">
              {error && (
                <Alert variant="warning" title="Input Required">
                  {error}
                </Alert>
              )}

              <Textarea
                label="Symptom Description (Free-Text)"
                rows={4}
                placeholder="Describe what you feel, location, triggers, and accompanying symptoms (e.g. Persistent dull pain in lower abdomen for 3 days with nausea)..."
                value={symptomsText}
                onChange={(e) => setSymptomsText(e.target.value)}
                helperText="Enter emergency keywords like 'crushing chest pain radiating to left arm' to verify instant <50ms Red-Flag 999 takeover."
              />

              {/* Quick Sample Symptom Chips */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Quick Sample Prompts (Click to test):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SYMPTOM_CHIPS.map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSymptomsText(sample)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors text-left ${
                        sample.toLowerCase().includes('crushing')
                          ? 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100 font-semibold'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-sky-300 hover:text-sky-700'
                      }`}
                    >
                      {sample.slice(0, 48)}...
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                <Select
                  label="Symptom Duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  options={[
                    { value: 'hours', label: 'A few hours (Acute)' },
                    { value: '1-3 days', label: '1 – 3 Days' },
                    { value: '4-7 days', label: '4 – 7 Days' },
                    { value: '1+ weeks', label: '1+ Weeks (Persistent)' },
                  ]}
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase">
                    Selected Body Regions
                  </label>
                  <div className="min-h-[42px] p-2 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap gap-1.5 items-center">
                    {selectedRegions.length === 0 ? (
                      <span className="text-xs text-slate-400">Tap SVG Body Map →</span>
                    ) : (
                      selectedRegions.map((r) => (
                        <Badge key={r} variant="primary" size="xs">
                          {r}
                        </Badge>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Pain Severity Scale 1-10 (FR-09) */}
              <RangeSlider
                value={painSeverity}
                onChange={(e) => setPainSeverity(Number(e.target.value))}
              />

              <Button
                type="submit"
                variant="teal"
                size="lg"
                fullWidth
                icon={<Sparkles className="w-4 h-4" />}
              >
                Evaluate Symptoms & Triage
              </Button>
            </form>
          </Card>

          {/* Triage Result Outcome Card (FR-12) */}
          {triageResult && (
            <div className="space-y-5">
              <Card
                title={`Recommended Specialty: ${triageResult.recommendedSpecialty}`}
                subtitle={`Confidence: ${triageResult.confidence}% • Red-Flag Scan: ${triageResult.latencyMs} ms`}
                statusAccent="teal"
                icon={<Stethoscope className="w-5 h-5 text-teal-600" />}
                badge={
                  <Badge
                    variant={
                      triageResult.urgency.includes('Urgent') ? 'critical' : 'warning'
                    }
                  >
                    {triageResult.urgency}
                  </Badge>
                }
              >
                <div className="space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {triageResult.rationale}
                  </p>

                  {triageResult.secondarySpecialties?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-500">Alternative Specialties:</span>
                      {triageResult.secondarySpecialties.map((sec) => (
                        <Badge key={sec} variant="neutral" size="xs">
                          {sec}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Doctor Consultation Questions */}
                  <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-sky-900 flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-sky-600" />
                      <span>Suggested Questions for Your Specialist</span>
                    </h4>
                    <ul className="space-y-1 text-xs text-sky-950">
                      {triageResult.questions.map((q, i) => (
                        <li key={i}>• {q}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <Link
                      to={`/doctors?specialty=${encodeURIComponent(
                        triageResult.recommendedSpecialty
                      )}`}
                    >
                      <Button
                        variant="primary"
                        icon={<ArrowRight className="w-4 h-4" />}
                        iconPosition="right"
                      >
                        Find {triageResult.recommendedSpecialty} Specialists in Khulna
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>

              {/* Live Matched Doctors from Backend */}
              <div className="space-y-3">
                <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    Live Verified Khulna Doctors ({triageResult.recommendedSpecialty})
                  </span>
                </h3>

                {loadingDoctors ? (
                  <p className="text-xs text-slate-500">Querying verified BMDC registry...</p>
                ) : matchedDoctors.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Browse our full{' '}
                    <Link to="/doctors" className="text-sky-600 font-bold underline">
                      Khulna Doctor Directory
                    </Link>{' '}
                    to view all verified specialists.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {matchedDoctors.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Badge variant="verified" size="xs">
                              BMDC {doc.bmdc_reg_no}
                            </Badge>
                            <h4 className="font-bold text-sm text-slate-900 mt-1">{doc.name}</h4>
                            <p className="text-xs text-slate-500">{doc.hospital}</p>
                          </div>
                          <span className="font-extrabold text-sm text-slate-900">
                            ৳{doc.consultation_fee}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-sky-600 shrink-0" />
                          <span>{doc.chamber_address}</span>
                        </p>
                        <Button
                          variant="teal"
                          size="sm"
                          fullWidth
                          icon={<CalendarPlus className="w-3.5 h-3.5" />}
                          onClick={() => setBookingDoctor(doc)}
                        >
                          Book Chamber Serial
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Alert variant="warning" title="Persistent Medical Safety Notice (NFR-15)">
                {MEDICAL_SAFETY_DISCLAIMER}
              </Alert>
            </div>
          )}
        </div>

        {/* Right Column: Interactive SVG Anatomical Body Map (FR-08) */}
        <div className="lg:col-span-5">
          <Card
            title="Interactive SVG Body Map (FR-08)"
            subtitle="Tap affected regions to refine clinical routing"
          >
            <AnatomicalBodyMap
              selectedRegions={selectedRegions}
              onToggleRegion={toggleRegion}
            />
          </Card>
        </div>
      </div>
      </div>

      {/* Deterministic Red-Flag Emergency Takeover Modal (<50ms, FR-11, UC-04) */}
      <RedFlagModal
        isOpen={Boolean(redFlagState)}
        onClose={() => setRedFlagState(null)}
        redFlag={redFlagState}
        nearestHospital={nearestHospital}
        icuAmbulance={icuAmbulance}
      />

      {/* Quick Chamber Serial Booking from Triage Results */}
      <BookingModal
        doctor={bookingDoctor}
        isOpen={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
      />
    </>
  );
}
