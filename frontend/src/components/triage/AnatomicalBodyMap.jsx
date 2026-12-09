import React from 'react';

const BODY_REGIONS = [
  { id: 'Head', label: 'Head & ENT', hint: 'Headache, dizziness, eye, ear, throat' },
  { id: 'Chest', label: 'Chest & Lungs', hint: 'Heartbeats, cough, breathing, chest discomfort' },
  { id: 'Abdomen', label: 'Abdomen', hint: 'Stomach pain, nausea, acidity, liver' },
  { id: 'Back', label: 'Back & Spine', hint: 'Lower back pain, posture, stiffness' },
  { id: 'Pelvis', label: 'Pelvis', hint: 'Urinary, pelvic cramps, OBGYN' },
  { id: 'Limbs', label: 'Arms & Legs', hint: 'Joints, sprains, swelling, numbness' },
  { id: 'Skin', label: 'Skin & General', hint: 'Rash, itching, fever, allergies' },
];

/**
 * Interactive Visual Anatomical SVG Body Map (FR-08)
 * Supports multi-region selection on both graphic SVG regions and touch-friendly region buttons.
 */
export default function AnatomicalBodyMap({ selectedRegions = [], onToggleRegion }) {
  const isSelected = (regionId) => selectedRegions.includes(regionId);

  const regionStyle = (regionId) =>
    isSelected(regionId)
      ? 'fill-sky-600 stroke-sky-900 opacity-95 cursor-pointer transition-all'
      : 'fill-sky-100 stroke-sky-500 hover:fill-teal-200 cursor-pointer transition-all';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center bg-slate-50 rounded-2xl border border-slate-200 p-4">
        <svg
          viewBox="0 0 220 340"
          className="w-48 sm:w-52 h-auto select-none"
          role="img"
          aria-label="Interactive Anatomical Body Map"
        >
          {/* Head */}
          <circle
            cx="110"
            cy="42"
            r="24"
            strokeWidth="2.5"
            className={regionStyle('Head')}
            onClick={() => onToggleRegion('Head')}
          />
          <text x="110" y="46" textAnchor="middle" className="text-[10px] font-bold fill-slate-900 pointer-events-none">
            Head
          </text>

          {/* Neck */}
          <rect x="100" y="66" width="20" height="12" rx="4" className="fill-slate-200 stroke-slate-400" strokeWidth="1.5" />

          {/* Chest */}
          <path
            d="M72 80 Q110 74 148 80 L144 138 L76 138 Z"
            strokeWidth="2.5"
            className={regionStyle('Chest')}
            onClick={() => onToggleRegion('Chest')}
          />
          <text x="110" y="114" textAnchor="middle" className="text-[10px] font-bold fill-slate-900 pointer-events-none">
            Chest
          </text>

          {/* Abdomen */}
          <rect
            x="76"
            y="142"
            width="68"
            height="46"
            rx="6"
            strokeWidth="2.5"
            className={regionStyle('Abdomen')}
            onClick={() => onToggleRegion('Abdomen')}
          />
          <text x="110" y="169" textAnchor="middle" className="text-[10px] font-bold fill-slate-900 pointer-events-none">
            Abdomen
          </text>

          {/* Pelvis */}
          <path
            d="M76 192 L144 192 L138 225 L82 225 Z"
            strokeWidth="2.5"
            className={regionStyle('Pelvis')}
            onClick={() => onToggleRegion('Pelvis')}
          />
          <text x="110" y="213" textAnchor="middle" className="text-[10px] font-bold fill-slate-900 pointer-events-none">
            Pelvis
          </text>

          {/* Left & Right Arms (Limbs) */}
          <rect
            x="40"
            y="84"
            width="26"
            height="108"
            rx="12"
            strokeWidth="2.5"
            className={regionStyle('Limbs')}
            onClick={() => onToggleRegion('Limbs')}
          />
          <rect
            x="154"
            y="84"
            width="26"
            height="108"
            rx="12"
            strokeWidth="2.5"
            className={regionStyle('Limbs')}
            onClick={() => onToggleRegion('Limbs')}
          />

          {/* Left & Right Legs (Limbs) */}
          <rect
            x="78"
            y="230"
            width="28"
            height="94"
            rx="12"
            strokeWidth="2.5"
            className={regionStyle('Limbs')}
            onClick={() => onToggleRegion('Limbs')}
          />
          <rect
            x="114"
            y="230"
            width="28"
            height="94"
            rx="12"
            strokeWidth="2.5"
            className={regionStyle('Limbs')}
            onClick={() => onToggleRegion('Limbs')}
          />
          <text x="110" y="280" textAnchor="middle" className="text-[9px] font-bold fill-slate-900 pointer-events-none">
            Limbs
          </text>
        </svg>
      </div>

      {/* Multi-Region Toggle Pills (includes Back & Skin) */}
      <div className="grid grid-cols-2 gap-2">
        {BODY_REGIONS.map((region) => {
          const active = isSelected(region.id);
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => onToggleRegion(region.id)}
              title={region.hint}
              className={`px-3 py-2 rounded-xl text-left text-xs border transition-all ${
                active
                  ? 'bg-sky-600 text-white border-sky-700 font-bold shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 font-medium'
              }`}
            >
              <div>{region.label}</div>
              <div className={`text-[10px] truncate ${active ? 'text-sky-100' : 'text-slate-400'}`}>
                {region.hint}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
