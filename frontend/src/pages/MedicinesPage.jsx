import React, { useState, useEffect, useCallback } from 'react';
import {
  Pill,
  Search,
  AlertTriangle,
  Camera,
  ShieldCheck,
  ArrowRightLeft,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { medicineService } from '../services/medicineService';
import { MEDICAL_SAFETY_DISCLAIMER } from '../constants/medical';
import { Badge, Button, Card, Input, Alert, Modal, SkeletonCard } from '../components/common';

const QUICK_INTERACTION_PAIRS = [
  { label: 'Ciprocin + Entacyd Plus', d1: 'Ciprocin', d2: 'Entacyd Plus' },
  { label: 'Seclo + Clopid', d1: 'Seclo', d2: 'Clopid' },
  { label: 'Napa + Napa Extend (Duplicate)', d1: 'Napa', d2: 'Napa Extend' },
  { label: 'Ecosprin + Clopid', d1: 'Ecosprin', d2: 'Clopid' },
  { label: 'Fexo + Entacyd Plus', d1: 'Fexo', d2: 'Entacyd Plus' },
];

const BOX_OCR_SAMPLES = [
  { label: 'Napa Extend 665mg Box Strip', detectedText: 'Napa Extend' },
  { label: 'Seclo 20mg Blister Pack', detectedText: 'Seclo' },
  { label: 'Monas 10mg Strip', detectedText: 'Monas' },
  { label: 'Ciprocin 500mg Box', detectedText: 'Ciprocin' },
];

export default function MedicinesPage() {
  const [activeTab, setActiveTab] = useState('directory'); // 'directory' | 'interactions'

  // Directory State
  const [queryText, setQueryText] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [allMedicineOptions, setAllMedicineOptions] = useState([]);
  const [loadingMeds, setLoadingMeds] = useState(true);
  const [ocrModalOpen, setOcrModalOpen] = useState(false);

  // Interaction Checker State
  const [drug1, setDrug1] = useState('Ciprocin');
  const [drug2, setDrug2] = useState('Entacyd Plus');
  const [interactionResult, setInteractionResult] = useState(null);
  const [checkingInteract, setCheckingInteract] = useState(false);
  const [interactError, setInteractError] = useState(null);

  const searchCatalog = useCallback(async (q = '') => {
    setLoadingMeds(true);
    const res = await medicineService.searchMedicines({ q: q.trim() || undefined });
    if (res.success && Array.isArray(res.data?.results)) {
      setMedicines(res.data.results);
      if (!q.trim()) {
        setAllMedicineOptions(res.data.results);
      }
    }
    setLoadingMeds(false);
  }, []);

  useEffect(() => {
    searchCatalog('');
  }, [searchCatalog]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    searchCatalog(queryText);
  };

  const handleCheckInteraction = async (e, customD1, customD2) => {
    if (e) e.preventDefault();
    const first = customD1 !== undefined ? customD1 : drug1;
    const second = customD2 !== undefined ? customD2 : drug2;
    setInteractError(null);

    if (!first.trim() || !second.trim()) {
      setInteractError('Please enter or select both concurrent medications to evaluate.');
      return;
    }

    setCheckingInteract(true);
    const res = await medicineService.checkInteraction(first.trim(), second.trim());
    setCheckingInteract(false);

    if (res.success && res.data) {
      setInteractionResult(res.data);
    } else {
      setInteractError(res.error || 'Could not evaluate drug interaction.');
    }
  };

  const getSeverityBadgeVariant = (severity = '') => {
    const s = severity.toLowerCase();
    if (s.includes('severe') || s.includes('contraindicated')) return 'emergency';
    if (s.includes('moderate') || s.includes('caution')) return 'warning';
    if (s.includes('minor') || s.includes('monitor')) return 'primary';
    return 'success';
  };

  const getAlertVariant = (severity = '') => {
    const s = severity.toLowerCase();
    if (s.includes('severe') || s.includes('contraindicated')) return 'emergency';
    if (s.includes('moderate') || s.includes('caution')) return 'warning';
    if (s.includes('minor') || s.includes('monitor')) return 'info';
    return 'success';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header + Tab Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="teal" size="xs" className="mb-2">
            FR-32 to FR-36 • DGDA Bangladesh Reference
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Bangladeshi Medicine Directory & Interaction Checker
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Look up Square, Beximco, and Healthcare commercial brands with BDT pricing and reciprocal interaction checks.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('directory')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'directory'
                ? 'bg-white text-sky-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Pill className="w-4 h-4" />
            <span>Medicine Directory</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('interactions')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'interactions'
                ? 'bg-white text-teal-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Interaction Checker</span>
          </button>
        </div>
      </div>

      {activeTab === 'directory' ? (
        <div className="space-y-6">
          {/* Search + Simulated Box OCR */}
          <form
            onSubmit={handleSearchSubmit}
            className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <Input
                label="Search Commercial Brand or Generic Name"
                placeholder="e.g. Napa, Seclo, Omeprazole, Monas, Ciprocin..."
                value={queryText}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  searchCatalog(e.target.value);
                }}
                icon={<Search className="w-4 h-4" />}
              />
            </div>
            <Button type="submit" variant="primary" icon={<Search className="w-4 h-4" />}>
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              icon={<Camera className="w-4 h-4 text-teal-600" />}
              onClick={() => setOcrModalOpen(true)}
            >
              Box OCR Scan (FR-34)
            </Button>
          </form>

          {/* Results Grid */}
          {loadingMeds ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <SkeletonCard key={n} />
              ))}
            </div>
          ) : medicines.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
              <Pill className="w-9 h-9 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Matching Medicines Found</h3>
              <p className="text-xs text-slate-500">
                Try searching for Napa, Seclo, Sergel, Monas, Ciprocin, Entacyd Plus, or Fexo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {medicines.map((med) => (
                <Card
                  key={med.id}
                  statusAccent="teal"
                  title={`${med.brand_name} ${med.strength}`}
                  subtitle={`${med.generic_name} • ${med.dosage_form}`}
                  badge={
                    <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
                      ৳ {Number(med.price_bdt).toFixed(2)}
                    </span>
                  }
                  footer={
                    <div className="flex items-center justify-between w-full text-[11px]">
                      <span className="font-semibold text-slate-600">{med.manufacturer}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setDrug1(med.brand_name);
                          setActiveTab('interactions');
                        }}
                        className="font-bold text-sky-600 hover:underline"
                      >
                        Check Interactions →
                      </button>
                    </div>
                  }
                >
                  <div className="space-y-2.5 text-xs text-slate-600">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant="primary" size="xs">
                        {med.therapeutic_class}
                      </Badge>
                      {med.pregnancy_category && (
                        <Badge variant="neutral" size="xs">
                          Preg Cat: {med.pregnancy_category}
                        </Badge>
                      )}
                    </div>

                    {Array.isArray(med.indications) && (
                      <p>
                        <strong className="text-slate-800">Uses:</strong> {med.indications.join(', ')}
                      </p>
                    )}

                    <p>
                      <strong className="text-slate-800">Food Relation:</strong> {med.food_relation}
                    </p>

                    {Array.isArray(med.side_effects) && med.side_effects.length > 0 && (
                      <p className="text-[11px] text-slate-500">
                        <strong>Possible Side Effects:</strong> {med.side_effects.join(', ')}
                      </p>
                    )}

                    {Array.isArray(med.precautions) && med.precautions.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900">
                        <strong>Precaution:</strong> {med.precautions[0]}
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* MULTI-DRUG INTERACTION CHECKER TAB (FR-35 & FR-36) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5">
            <Card
              title="Evaluate Concurrent Medications"
              subtitle="Queries PostgreSQL drug_interactions safety matrix"
              icon={<ArrowRightLeft className="w-5 h-5 text-teal-600" />}
            >
              <form onSubmit={(e) => handleCheckInteraction(e)} className="space-y-4">
                {interactError && (
                  <Alert variant="warning" title="Validation Error">
                    {interactError}
                  </Alert>
                )}

                <Input
                  label="Medication A (Brand or Generic)"
                  placeholder="e.g. Ciprocin or Ciprofloxacin"
                  value={drug1}
                  onChange={(e) => setDrug1(e.target.value)}
                  list="mednex-drug-list"
                  required
                />

                <Input
                  label="Medication B (Brand or Generic)"
                  placeholder="e.g. Entacyd Plus or Antacid"
                  value={drug2}
                  onChange={(e) => setDrug2(e.target.value)}
                  list="mednex-drug-list"
                  required
                />

                <datalist id="mednex-drug-list">
                  {allMedicineOptions.map((m) => (
                    <option key={m.id} value={m.brand_name}>
                      {m.brand_name} ({m.generic_name})
                    </option>
                  ))}
                </datalist>

                <Button
                  type="submit"
                  variant="teal"
                  fullWidth
                  loading={checkingInteract}
                  icon={<ArrowRightLeft className="w-4 h-4" />}
                >
                  Evaluate Interaction
                </Button>

                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                    Quick Interaction Test Pairs:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_INTERACTION_PAIRS.map((pair) => (
                      <button
                        key={pair.label}
                        type="button"
                        onClick={() => {
                          setDrug1(pair.d1);
                          setDrug2(pair.d2);
                          handleCheckInteraction(null, pair.d1, pair.d2);
                        }}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-700 hover:text-sky-800 transition-colors"
                      >
                        {pair.label}
                      </button>
                    ))}
                  </div>
                </div>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-5">
            {interactionResult ? (
              <Card
                title={`Interaction Result: ${interactionResult.drug1} + ${interactionResult.drug2}`}
                subtitle={
                  interactionResult.interaction_found
                    ? 'Clinical Interaction Rule Matched'
                    : 'No Known Matrix Contraindication'
                }
                statusAccent={
                  interactionResult.interaction_found ? 'warning' : 'success'
                }
                badge={
                  <Badge variant={getSeverityBadgeVariant(interactionResult.severity)}>
                    {interactionResult.severity}
                  </Badge>
                }
              >
                <div className="space-y-4">
                  <Alert
                    variant={getAlertVariant(interactionResult.severity)}
                    title={interactionResult.severity}
                  >
                    {interactionResult.effect}
                  </Alert>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <h4 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-teal-600" />
                      <span>Clinical Administration Recommendation</span>
                    </h4>
                    <p className="text-sm text-slate-800 leading-relaxed">
                      {interactionResult.recommendation}
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
                <ArrowRightLeft className="w-10 h-10 text-teal-500 mx-auto" />
                <h3 className="font-bold text-slate-900">Ready to Screen Concurrent Drugs</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Select two medications (e.g. Ciprocin + Entacyd Plus or Seclo + Clopid) and click Evaluate Interaction to inspect clinical chelation and CYP2C19 safety rules.
                </p>
              </div>
            )}

            <Alert variant="warning" title="Informational Reference Only">
              {MEDICAL_SAFETY_DISCLAIMER}
            </Alert>
          </div>
        </div>
      )}

      {/* Simulated Box OCR Recognition Modal (FR-34) */}
      <Modal
        isOpen={ocrModalOpen}
        onClose={() => setOcrModalOpen(false)}
        title="Medicine Package Box OCR Scanner (FR-34)"
        subtitle="Simulate camera package recognition or upload a strip image"
        icon={<Camera className="w-5 h-5 text-teal-600" />}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Upload a medicine blister strip/box photo or choose a Bangladeshi commercial package sample to identify its generic composition and safety details.
          </p>

          <label className="block border-2 border-dashed border-teal-300 rounded-xl p-5 text-center bg-teal-50/40 cursor-pointer hover:border-teal-500">
            <Camera className="w-7 h-7 text-teal-600 mx-auto mb-1.5" />
            <span className="text-xs font-bold text-slate-800 block">
              Upload Strip / Box Photo (PNG / JPEG)
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const guessed = file.name.replace(/\.[^.]+$/, '').split(/[-_ ]/)[0] || 'Napa';
                  setQueryText(guessed);
                  searchCatalog(guessed);
                  setOcrModalOpen(false);
                }
              }}
            />
          </label>

          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase text-slate-400">
              Or Test Sample Package Recognition:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {BOX_OCR_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setQueryText(sample.detectedText);
                    searchCatalog(sample.detectedText);
                    setOcrModalOpen(false);
                  }}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 text-left text-xs font-bold text-slate-800"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
