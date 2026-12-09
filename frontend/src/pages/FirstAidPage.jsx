import React, { useState, useEffect, useRef } from 'react';
import {
  HeartPulse,
  Play,
  Square,
  CheckCircle2,
  XCircle,
  Volume2,
  PhoneCall,
  Flame,
  Droplets,
  Wind,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import { BANGLADESH_HOTLINES, MEDICAL_SAFETY_DISCLAIMER } from '../constants/medical';
import { Badge, Button, Card, Alert } from '../components/common';

const FIRST_AID_PROTOCOLS = [
  {
    id: 'burns',
    title: 'Thermal & Scald Burns',
    badge: 'Immediate Cooling',
    steps: [
      'Move the person away from the heat source and remove restrictive jewelry/watches before swelling starts.',
      'Cool the burned area under clean cool running tap water for at least 20 minutes.',
      'Loosely cover the burn with clean cling film or a sterile non-fluffy dressing.',
      'Seek hospital care immediately for deep, facial, electrical, chemical, or large burns.',
    ],
    dos: [
      'Run cool (not ice-cold) clean water over the burn for 20 minutes.',
      'Keep the person warm overall to avoid hypothermia while cooling the limb.',
    ],
    donts: [
      'DO NOT apply toothpaste, raw egg, butter, turmeric, or oil — this traps heat and causes severe infection.',
      'DO NOT apply ice directly or pop/break intact blisters.',
    ],
  },
  {
    id: 'bleeding',
    title: 'Severe External Bleeding',
    badge: 'Direct Pressure',
    steps: [
      'Ensure scene safety and wear disposable gloves if available.',
      'Apply firm, continuous direct pressure directly over the wound using a clean cloth or sterile gauze.',
      'If blood soaks through, place another pad on top without removing the first pad.',
      'Keep the patient lying flat, keep them warm, and dial 999 immediately.',
    ],
    dos: [
      'Maintain continuous firm pressure for at least 10–15 minutes until EMS arrives.',
      'Elevate the injured limb above heart level if no bone fracture is suspected.',
    ],
    donts: [
      'DO NOT pack wounds with dirt, ash, herbal powder, or coffee grounds.',
      'DO NOT remove an embedded object (knife/glass); press firmly around the edges instead.',
    ],
  },
  {
    id: 'choking',
    title: 'Adult Choking (Airway Obstruction)',
    badge: 'Heimlich Maneuver',
    steps: [
      'Ask "Are you choking?" If they can cough forcefully, encourage coughing.',
      'If unable to cough, speak, or breathe: stand behind the person and deliver 5 firm back blows between shoulder blades.',
      'Perform up to 5 abdominal thrusts (Heimlich maneuver): place fist just above the navel, pull inward and upward sharply.',
      'Alternate 5 back blows and 5 abdominal thrusts until the object is expelled or call 999.',
    ],
    dos: [
      'Act immediately if the airway is completely blocked and the victim is silent.',
      'Start CPR immediately if the choking person becomes unconscious.',
    ],
    donts: [
      'DO NOT perform blind finger sweeps in the mouth (may push object deeper).',
      'DO NOT give water or food to someone actively choking.',
    ],
  },
  {
    id: 'snakebite',
    title: 'Snake & Venomous Animal Bites',
    badge: 'Rural & Regional Protocol',
    steps: [
      'Keep the person completely calm and still — panic and movement accelerate venom spread.',
      'Immobilize the bitten limb using a loose splint at or slightly below heart level.',
      'Remove rings, bangles, or tight clothing near the bite before swelling begins.',
      'Transport immediately to KMCH or nearest government hospital stocked with Antivenom (ASV).',
    ],
    dos: [
      'Keep the patient calm, immobilized, and rush to a hospital with antivenom.',
      'Note the time of the bite and visual appearance from a safe distance.',
    ],
    donts: [
      'DO NOT suck the venom out by mouth or cut the wound with a blade.',
      'DO NOT tie tight tourniquets (can cause limb gangrene/amputation) or rely on traditional ozha/snake charmers.',
    ],
  },
  {
    id: 'sprains',
    title: 'Sprains & Joint Strains (R.I.C.E.)',
    badge: 'R.I.C.E. Method',
    steps: [
      'Rest: Stop physical activity and avoid putting weight on the injured joint.',
      'Ice: Apply an ice pack wrapped in a thin towel for 15–20 minutes every 2–3 hours.',
      'Compression: Wrap comfortably with an elastic bandage (not so tight that toes/fingers numb).',
      'Elevation: Keep the injured limb raised above heart level while resting.',
    ],
    dos: [
      'Seek an X-ray/orthopedic evaluation if unable to bear weight or if the bone looks deformed.',
    ],
    donts: [
      'DO NOT vigorously massage a fresh sprain or apply hot water bags in the first 48 hours.',
    ],
  },
  {
    id: 'heatstroke',
    title: 'Heat Stroke & Fainting',
    badge: 'Rapid Cooling',
    steps: [
      'Move the person into shade or an air-conditioned space and loosen outer clothing.',
      'Cool rapidly using wet cloths, cool misting + fanning, and ice packs at the neck, armpits, and groin.',
      'For simple fainting (with breathing intact), lay flat and elevate legs ~30 cm.',
      'If confused, unresponsive, or body temperature is dangerously high, dial 999 immediately.',
    ],
    dos: [
      'Offer small sips of oral rehydration solution (ORS) only if the person is fully alert.',
    ],
    donts: [
      'DO NOT pour water into the mouth of an unconscious or drowsy person.',
    ],
  },
];

export default function FirstAidPage() {
  const [selectedId, setSelectedId] = useState('burns');

  // Web Audio Interactive CPR Metronome State (FR-31)
  const [bpm, setBpm] = useState(110);
  const [isPlaying, setIsPlaying] = useState(false);
  const [beatPulse, setBeatPulse] = useState(false);
  const [beatCount, setBeatCount] = useState(0);

  const audioCtxRef = useRef(null);
  const timerRef = useRef(null);

  const playClickTone = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (e) {
      // Visual metronome continues cleanly even if audio is muted
    }
  };

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      setBeatPulse(false);
      return;
    }

    const intervalMs = Math.round(60000 / bpm);
    const tick = () => {
      playClickTone();
      setBeatPulse(true);
      setBeatCount((c) => c + 1);
      setTimeout(() => setBeatPulse(false), Math.min(180, intervalMs / 2));
    };

    tick();
    timerRef.current = setInterval(tick, intervalMs);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, bpm]);

  const activeProtocol =
    FIRST_AID_PROTOCOLS.find((p) => p.id === selectedId) || FIRST_AID_PROTOCOLS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="emergency" size="xs" className="mb-2">
            FR-29, FR-30, FR-31 • Offline-Capable Guidance
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Clinical First Aid Assistant & Interactive CPR
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Medically reviewed bystander protocols with clear DOs/DON'Ts and an acoustic 100–120 BPM CPR metronome.
          </p>
        </div>

        <a
          href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-sm shadow-md shrink-0"
        >
          <PhoneCall className="w-4 h-4" />
          <span>Emergency 999</span>
        </a>
      </div>

      {/* Main Split Grid: CPR Metronome (Left 5 cols) + First Aid Protocols (Right 7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* CPR METRONOME WIDGET (FR-31) */}
        <div className="lg:col-span-5">
          <Card
            title="CPR Acoustic Metronome (FR-31)"
            subtitle="Clinically recommended 100–120 compressions/min"
            statusAccent="emergency"
            icon={<HeartPulse className="w-5 h-5 text-red-600" />}
            badge={
              <Badge variant={isPlaying ? 'emergency' : 'neutral'} dot pulse={isPlaying}>
                {isPlaying ? `${bpm} BPM Active` : 'Standby'}
              </Badge>
            }
          >
            <div className="space-y-5 text-center">
              {/* Visual Pulse Ring */}
              <div className="py-4 flex flex-col items-center justify-center">
                <div
                  className={`w-36 h-36 rounded-full flex flex-col items-center justify-center border-4 transition-transform duration-100 ${
                    beatPulse
                      ? 'scale-110 bg-red-600 text-white border-red-300 shadow-2xl shadow-red-500/50'
                      : 'scale-100 bg-red-50 text-red-700 border-red-200'
                  }`}
                >
                  <HeartPulse className={`w-10 h-10 mb-1 ${beatPulse ? 'text-white' : 'text-red-600'}`} />
                  <span className="text-2xl font-extrabold">{bpm}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest">BPM</span>
                </div>

                {isPlaying && (
                  <p className="text-xs font-bold text-red-700 mt-3">
                    Compressions Tracked: {beatCount} (Push hard & fast ~5 cm depth)
                  </p>
                )}
              </div>

              {/* Target Rate Slider (100 - 120 BPM) */}
              <div className="space-y-2 text-left bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>Compression Tempo</span>
                  <span className="text-red-600">{bpm} BPM</span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={120}
                  step={2}
                  value={bpm}
                  onChange={(e) => setBpm(Number(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                  <span>100 BPM</span>
                  <span>110 BPM (Ideal)</span>
                  <span>120 BPM</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {isPlaying ? (
                  <Button
                    variant="secondary"
                    fullWidth
                    size="lg"
                    icon={<Square className="w-4 h-4 fill-slate-800" />}
                    onClick={() => setIsPlaying(false)}
                  >
                    Stop CPR Metronome
                  </Button>
                ) : (
                  <Button
                    variant="emergency"
                    fullWidth
                    size="lg"
                    icon={<Play className="w-4 h-4 fill-white" />}
                    onClick={() => {
                      setBeatCount(0);
                      setIsPlaying(true);
                    }}
                  >
                    Start Web Audio Beat ({bpm} BPM)
                  </Button>
                )}
              </div>

              <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Hands-Only CPR: Push center of chest at each beat after calling 999.</span>
              </p>
            </div>
          </Card>
        </div>

        {/* FIRST AID PROTOCOLS (FR-29 & FR-30) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Condition Selector Pills */}
          <div className="flex flex-wrap gap-2">
            {FIRST_AID_PROTOCOLS.map((proto) => {
              const active = proto.id === selectedId;
              return (
                <button
                  key={proto.id}
                  type="button"
                  onClick={() => setSelectedId(proto.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  {proto.title}
                </button>
              );
            })}
          </div>

          {/* Active Protocol Steps + Color-Coded DOs & DON'Ts */}
          <Card
            title={activeProtocol.title}
            subtitle="Step-by-step reviewed clinical bystander protocol"
            badge={<Badge variant="primary" size="xs">{activeProtocol.badge}</Badge>}
          >
            <div className="space-y-5">
              {/* Steps */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Immediate Action Steps
                </h3>
                <ol className="space-y-2">
                  {activeProtocol.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-sky-100 text-sky-800 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Color-Coded DOs & DON'Ts (FR-30) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>DO (Safe Practice)</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-emerald-950">
                    {activeProtocol.dos.map((d, i) => (
                      <li key={i} className="leading-relaxed">• {d}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-2">
                  <h4 className="font-extrabold text-xs uppercase tracking-wider text-red-800 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>DON'T (Prevent Harm)</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-red-950">
                    {activeProtocol.donts.map((d, i) => (
                      <li key={i} className="leading-relaxed">• {d}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Card>

          <Alert variant="warning" title="Mandatory Clinical Safety Notice (NFR-15)">
            {MEDICAL_SAFETY_DISCLAIMER}
          </Alert>
        </div>
      </div>
    </div>
  );
}
