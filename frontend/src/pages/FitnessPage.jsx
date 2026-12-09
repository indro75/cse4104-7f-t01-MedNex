import React, { useState, useEffect, useCallback } from 'react';
import {
  Scale,
  Droplets,
  Flame,
  TrendingUp,
  Download,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { fitnessService } from '../services/fitnessService';
import { GENDERS } from '../constants/medical';
import { Badge, Button, Card, Input, Select, Alert } from '../components/common';

export default function FitnessPage() {
  const { user, isAuthenticated } = useAuth();
  const { exportTimelineJson, syncTimelineFromBackend } = useHealth();

  const [weightKg, setWeightKg] = useState('70');
  const [heightCm, setHeightCm] = useState('173');
  const [age, setAge] = useState(user?.age ? String(user.age) : '28');
  const [gender, setGender] = useState(user?.gender || 'Male');
  const [notes, setNotes] = useState('');

  const [errors, setErrors] = useState({});
  const [calculating, setCalculating] = useState(false);
  const [latestResult, setLatestResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [apiError, setApiError] = useState(null);

  const loadBmiHistory = useCallback(async () => {
    if (!isAuthenticated) {
      // Guest baseline demo curve for chart preview
      setHistory([
        { id: 1, date: '2026-11-01', weight_kg: 73.0, bmi: 24.39, category: 'Normal weight' },
        { id: 2, date: '2026-11-15', weight_kg: 71.8, bmi: 23.99, category: 'Normal weight' },
        { id: 3, date: '2026-11-28', weight_kg: 71.5, bmi: 23.89, category: 'Normal weight' },
      ]);
      return;
    }

    const res = await fitnessService.getBmiHistory();
    if (res.success && Array.isArray(res.data?.history)) {
      setHistory(res.data.history);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadBmiHistory();
  }, [loadBmiHistory]);

  const validate = () => {
    const errs = {};
    const w = Number(weightKg);
    const h = Number(heightCm);
    const a = Number(age);

    if (!weightKg || Number.isNaN(w) || w <= 0 || w > 500) {
      errs.weightKg = 'Weight must be between 0.1 and 500 kg.';
    }
    if (!heightCm || Number.isNaN(h) || h <= 30 || h > 300) {
      errs.heightCm = 'Height must be between 30.1 and 300 cm.';
    }
    if (!age || !Number.isInteger(a) || a < 1 || a > 125) {
      errs.age = 'Age must be an integer between 1 and 125.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    setCalculating(true);
    const res = await fitnessService.calculateAndLogBmi({
      weight_kg: Number(weightKg),
      height_cm: Number(heightCm),
      age: Number(age),
      gender,
      notes: notes.trim() || undefined,
    });
    setCalculating(false);

    if (res.success && res.data) {
      setLatestResult(res.data);
      setNotes('');
      if (res.data.saved && res.data.log) {
        setHistory((prev) => [res.data.log, ...prev]);
        syncTimelineFromBackend();
      } else if (!isAuthenticated) {
        setHistory((prev) => [
          {
            id: Date.now(),
            date: new Date().toISOString().split('T')[0],
            weight_kg: res.data.weight_kg,
            bmi: res.data.bmi,
            category: res.data.category,
          },
          ...prev,
        ]);
      }
    } else {
      setApiError(res.error || 'Could not compute BMI.');
    }
  };

  const getBmiVariant = (category = '') => {
    if (category === 'Normal weight') return 'success';
    if (category === 'Underweight' || category === 'Overweight') return 'warning';
    return 'critical';
  };

  const chartData = [...history]
    .slice()
    .reverse()
    .map((item) => ({
      date: item.date,
      weight: Number(item.weight_kg),
      bmi: Number(item.bmi),
    }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="primary" size="xs" className="mb-2">
            FR-37 to FR-41 • WHO Anthropometric Standards
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Fitness Check (BMI, BMR & Longitudinal Vitals)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Calculate your WHO BMI score, daily hydration target, and track longitudinal weight curves with Recharts.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={<Download className="w-4 h-4" />}
          onClick={() => exportTimelineJson(user?.name || 'Patient')}
        >
          Export JSON History (FR-41)
        </Button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Calculator Form (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <Card
            title="BMI & BMR Calculator (FR-37, FR-39)"
            subtitle={
              isAuthenticated
                ? 'Entries automatically persist to PostgreSQL'
                : 'Sign in to persist longitudinal entries to your profile'
            }
            icon={<Scale className="w-5 h-5 text-sky-600" />}
          >
            <form onSubmit={handleCalculate} className="space-y-4">
              {apiError && (
                <Alert variant="critical" title="Calculation Error">
                  {apiError}
                </Alert>
              )}

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Weight (kg)"
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  error={errors.weightKg}
                  required
                />
                <Input
                  label="Height (cm)"
                  type="number"
                  step="0.1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  error={errors.heightCm}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <Input
                  label="Age (Years)"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  error={errors.age}
                  required
                />
                <Select
                  label="Gender"
                  options={GENDERS}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                />
              </div>

              <Input
                label="Checkup Notes (Optional)"
                placeholder="e.g. Morning fasting weight check"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />

              <Button
                type="submit"
                variant="teal"
                fullWidth
                loading={calculating}
                icon={<Activity className="w-4 h-4" />}
              >
                Calculate & Log Vitals
              </Button>
            </form>
          </Card>

          {latestResult && (
            <Card
              title="Latest Screening Result"
              statusAccent={latestResult.category === 'Normal weight' ? 'success' : 'warning'}
              badge={
                <Badge variant={getBmiVariant(latestResult.category)}>
                  WHO: {latestResult.category}
                </Badge>
              }
            >
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
                    <span className="text-[10px] font-bold uppercase text-sky-700 block">
                      BMI Score
                    </span>
                    <span className="text-xl font-extrabold text-slate-900">{latestResult.bmi}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <span className="text-[10px] font-bold uppercase text-amber-800 block">
                      BMR (kcal)
                    </span>
                    <span className="text-xl font-extrabold text-slate-900">{latestResult.bmr}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-teal-50 border border-teal-200">
                    <span className="text-[10px] font-bold uppercase text-teal-800 block">
                      Water Target
                    </span>
                    <span className="text-xl font-extrabold text-slate-900">
                      {latestResult.water_target_liters} L
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">{latestResult.guidance}</p>
                <p className="text-[11px] text-slate-400">{latestResult.note}</p>
              </div>
            </Card>
          )}
        </div>

        {/* Right: Recharts Longitudinal Weight & BMI Curve + History Table (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title="Longitudinal Weight & BMI Curve (Recharts)"
            subtitle="FR-40 • Trend across recorded anthropometric entries"
            icon={<TrendingUp className="w-5 h-5 text-teal-600" />}
          >
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="mednexWeightGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284c7" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0284c7" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} domain={['auto', 'auto']} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="weight"
                    name="Weight (kg)"
                    stroke="#0284c7"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#mednexWeightGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="bmi"
                    name="BMI"
                    stroke="#0d9488"
                    strokeWidth={2}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Recorded BMI & Weight History" subtitle={`${history.length} entry/entries`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Weight (kg)</th>
                    <th className="py-2 px-3">BMI</th>
                    <th className="py-2 px-3">WHO Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2.5 px-3 font-mono text-slate-700">{entry.date}</td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{entry.weight_kg} kg</td>
                      <td className="py-2.5 px-3 font-bold text-sky-700">{entry.bmi}</td>
                      <td className="py-2.5 px-3">
                        <Badge variant={getBmiVariant(entry.category)} size="xs">
                          {entry.category}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
