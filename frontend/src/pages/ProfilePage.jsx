import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Save,
  Plus,
  X,
  Download,
  Scale,
  Phone,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { Button, Card, Input, Select, Badge, Alert } from '../components/common';
import { BLOOD_GROUPS, GENDERS } from '../constants/medical';

export default function ProfilePage() {
  const { user, updateProfile, isLoading } = useAuth();
  const { exportTimelineJson, syncTimelineFromBackend } = useHealth();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    age: '',
    gender: 'Male',
    blood_group: 'B+',
    city: 'Khulna',
    emergency_contact: '',
  });
  const [allergies, setAllergies] = useState([]);
  const [newAllergy, setNewAllergy] = useState('');
  const [conditions, setConditions] = useState([]);
  const [newCondition, setNewCondition] = useState('');
  const [errors, setErrors] = useState({});
  const [statusAlert, setStatusAlert] = useState(null);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        age: user.age !== undefined && user.age !== null ? String(user.age) : '',
        gender: user.gender || 'Male',
        blood_group: user.blood_group || 'B+',
        city: user.city || 'Khulna',
        emergency_contact: user.emergency_contact || '',
      });
      setAllergies(Array.isArray(user.allergies) ? user.allergies : []);
      setConditions(Array.isArray(user.chronic_conditions) ? user.chronic_conditions : []);
    }
  }, [user]);

  const addAllergy = () => {
    const trimmed = newAllergy.trim();
    if (trimmed && !allergies.includes(trimmed)) {
      setAllergies([...allergies, trimmed]);
    }
    setNewAllergy('');
  };

  const addCondition = () => {
    const trimmed = newCondition.trim();
    if (trimmed && !conditions.includes(trimmed)) {
      setConditions([...conditions, trimmed]);
    }
    setNewCondition('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }
    if (form.age !== '') {
      const n = Number(form.age);
      if (!Number.isInteger(n) || n < 0 || n > 125) {
        errs.age = 'Age must be an integer between 0 and 125.';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusAlert(null);
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      age: form.age !== '' ? Number(form.age) : undefined,
      gender: form.gender,
      blood_group: form.blood_group,
      city: form.city.trim() || 'Khulna',
      emergency_contact: form.emergency_contact.trim() || undefined,
      allergies,
      chronic_conditions: conditions,
    };

    const res = await updateProfile(payload);
    if (res.success) {
      setStatusAlert({
        type: 'success',
        title: 'Clinical Profile Saved',
        message: 'Your personal medical metadata has been persisted to your MedNex profile.',
      });
      syncTimelineFromBackend();
    } else {
      setStatusAlert({
        type: 'critical',
        title: 'Update Failed',
        message: res.error || 'Could not update profile.',
      });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="primary" size="xs" className="mb-2">
            FR-06 • Clinical Metadata Management
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Patient Clinical Profile
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Maintain accurate blood group, drug/food allergies, chronic conditions, and emergency contacts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={<Download className="w-3.5 h-3.5" />}
            onClick={() => exportTimelineJson(user?.name)}
          >
            Export JSON (FR-41)
          </Button>
          <Link to="/fitness">
            <Button variant="teal" size="sm" icon={<Scale className="w-3.5 h-3.5" />}>
              BMI & Vitals Curve
            </Button>
          </Link>
        </div>
      </div>

      {statusAlert && (
        <Alert
          variant={statusAlert.type}
          title={statusAlert.title}
          dismissible
          onDismiss={() => setStatusAlert(null)}
        >
          {statusAlert.message}
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Clinical Summary Card */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title={user?.name || 'Patient'}
            subtitle={user?.email}
            icon={<User className="w-5 h-5 text-sky-600" />}
            statusAccent="primary"
          >
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-medium">Blood Group</span>
                <Badge variant="emergency" size="xs">
                  {form.blood_group || 'B+'}
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                <span className="text-slate-500 font-medium">Emergency Contact</span>
                <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                  <Phone className="w-3 h-3 text-red-500" />
                  {form.emergency_contact || 'Not set'}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 space-y-1">
                <span className="font-bold text-sky-900 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
                  <span>Active Allergies ({allergies.length})</span>
                </span>
                <p className="text-sky-800">
                  {allergies.length > 0 ? allergies.join(', ') : 'None recorded'}
                </p>
              </div>
            </div>
          </Card>

          <Link
            to="/dashboard"
            className="block p-4 rounded-2xl bg-slate-900 text-white hover:bg-slate-800 transition-colors text-xs"
          >
            <div className="font-bold flex items-center justify-between">
              <span>Return to Patient Dashboard</span>
              <ArrowRight className="w-4 h-4 text-sky-400" />
            </div>
            <p className="text-slate-400 mt-1">
              View active chamber serial tickets and recent activity timeline.
            </p>
          </Link>
        </div>

        {/* Right Editable Profile Form */}
        <div className="lg:col-span-8">
          <Card title="Edit Clinical Information" subtitle="Synced via PUT /api/users/profile">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  error={errors.name}
                  required
                />
                <Input
                  label="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <Input
                  label="Age"
                  type="number"
                  min="0"
                  max="125"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  error={errors.age}
                />
                <Select
                  label="Gender"
                  options={GENDERS}
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                />
                <Select
                  label="Blood Group"
                  options={BLOOD_GROUPS}
                  value={form.blood_group}
                  onChange={(e) => setForm({ ...form, blood_group: e.target.value })}
                />
                <Input
                  label="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>

              <Input
                label="Emergency Contact Number"
                placeholder="+88018XXXXXXXX"
                value={form.emergency_contact}
                onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })}
              />

              {/* Interactive Allergies Tag Manager */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Known Drug / Food Allergies
                </label>
                <div className="flex flex-wrap gap-2">
                  {allergies.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => setAllergies(allergies.filter((a) => a !== item))}
                        className="hover:text-red-700"
                        aria-label={`Remove allergy ${item}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add allergy (e.g. Penicillin, Sulfa, Peanuts)"
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAllergy();
                      }
                    }}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                  />
                  <Button type="button" variant="outline" size="sm" icon={<Plus className="w-4 h-4" />} onClick={addAllergy}>
                    Add
                  </Button>
                </div>
              </div>

              {/* Interactive Chronic Conditions Tag Manager */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 tracking-wide uppercase">
                  Chronic Health Conditions
                </label>
                <div className="flex flex-wrap gap-2">
                  {conditions.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 border border-sky-300 text-xs font-bold"
                    >
                      <span>{item}</span>
                      <button
                        type="button"
                        onClick={() => setConditions(conditions.filter((c) => c !== item))}
                        className="hover:text-red-700"
                        aria-label={`Remove condition ${item}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add condition (e.g. Hypertension, Mild Asthma, Diabetes)"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCondition();
                      }
                    }}
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-sky-500"
                  />
                  <Button type="button" variant="outline" size="sm" icon={<Plus className="w-4 h-4" />} onClick={addCondition}>
                    Add
                  </Button>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" variant="teal" loading={isLoading} icon={<Save className="w-4 h-4" />}>
                  Save Clinical Profile
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
