import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Mail,
  Lock,
  Phone,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Select, Alert } from '../components/common';
import {
  BLOOD_GROUPS,
  GENDERS,
  KHULNA_AREAS,
  MEDICAL_SAFETY_DISCLAIMER,
} from '../constants/medical';

export default function SignupPage() {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    age: '',
    gender: 'Male',
    blood_group: 'B+',
    city: 'Khulna',
    emergency_contact: '',
    allergiesText: '',
    chronicText: '',
    consentChecked: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (field) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Full name must be at least 2 characters.';
    }
    if (!form.email.trim() || !emailRegex.test(form.email.trim())) {
      errs.email = 'Please provide a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      errs.phone = 'Please provide a valid Bangladesh phone number.';
    }
    if (!form.password || form.password.length < 6) {
      errs.password = 'Password must be at least 6 characters long.';
    }
    if (form.password !== form.confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    if (form.age !== '') {
      const ageNum = Number(form.age);
      if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 125) {
        errs.age = 'Age must be a whole number between 0 and 125.';
      }
    }
    if (!form.consentChecked) {
      errs.consentChecked =
        'You must agree to the Mandatory Medical Safety Disclaimer before creating an account.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    const allergies = form.allergiesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const chronic_conditions = form.chronicText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      age: form.age !== '' ? Number(form.age) : undefined,
      gender: form.gender,
      blood_group: form.blood_group,
      city: form.city.trim() || 'Khulna',
      emergency_contact: form.emergency_contact.trim() || undefined,
      allergies,
      chronic_conditions,
    };

    const res = await register(payload);
    if (res.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setApiError(res.error || 'Could not create account.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-bold border border-teal-200 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>FR-01 & FR-02 Clinical Onboarding</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Create Your Clinical Account
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Initialize your personal health profile for Khulna Division triage and chamber serials.
            </p>
          </div>
          <div className="text-xs text-slate-500 shrink-0">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-sky-600 hover:underline">
              Sign In
            </Link>
          </div>
        </div>

        {apiError && (
          <Alert variant="critical" title="Registration Error">
            {apiError}
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {/* Primary Identity Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              placeholder="Tanvir Ahmed"
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
              required
              icon={<User className="w-4 h-4" />}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="tanvir@mednex.bd"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              required
              icon={<Mail className="w-4 h-4" />}
            />
          </div>

          {/* Contact & City Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Phone (Bangladesh)"
              placeholder="01711-000111"
              value={form.phone}
              onChange={handleChange('phone')}
              error={errors.phone}
              required
              icon={<Phone className="w-4 h-4" />}
            />
            <Input
              label="Emergency Contact Number"
              placeholder="01811-000222 (Optional)"
              value={form.emergency_contact}
              onChange={handleChange('emergency_contact')}
              icon={<Phone className="w-4 h-4" />}
            />
          </div>

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signup-password"
                className="block text-xs font-bold text-slate-700 tracking-wide uppercase"
              >
                Password (min 6 chars) <span className="text-red-500">*</span>
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange('password')}
                  required
                  className={`block w-full rounded-xl border text-sm pl-10 pr-10 py-2.5 focus:outline-hidden ${
                    errors.password
                      ? 'border-red-400 bg-red-50/50 focus:ring-2 focus:ring-red-400'
                      : 'border-slate-300 bg-white focus:ring-2 focus:ring-sky-500'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600 font-medium">{errors.password}</p>}
            </div>

            <Input
              label="Confirm Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              error={errors.confirmPassword}
              required
              icon={<Lock className="w-4 h-4" />}
            />
          </div>

          {/* Demographics & Clinical Metadata */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <Input
              label="Age"
              type="number"
              min="0"
              max="125"
              placeholder="28"
              value={form.age}
              onChange={handleChange('age')}
              error={errors.age}
            />
            <Select
              label="Gender"
              options={GENDERS}
              value={form.gender}
              onChange={handleChange('gender')}
            />
            <Select
              label="Blood Group"
              options={BLOOD_GROUPS}
              value={form.blood_group}
              onChange={handleChange('blood_group')}
            />
            <Input
              label="City / Region"
              placeholder="Khulna"
              value={form.city}
              onChange={handleChange('city')}
              helperText={`e.g. ${KHULNA_AREAS.slice(0, 3).join(', ')}`}
            />
          </div>

          {/* Allergies & Chronic Conditions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Known Allergies (Optional)"
              placeholder="Penicillin, Dust, Shellfish"
              value={form.allergiesText}
              onChange={handleChange('allergiesText')}
              helperText="Separate multiple allergies with commas."
            />
            <Input
              label="Chronic Conditions (Optional)"
              placeholder="Mild Asthma, Hypertension"
              value={form.chronicText}
              onChange={handleChange('chronicText')}
              helperText="Separate multiple conditions with commas."
            />
          </div>

          {/* Mandatory Medical Safety Disclaimer Consent (FR-02) */}
          <div
            className={`p-4 rounded-2xl border transition-colors ${
              errors.consentChecked
                ? 'bg-red-50 border-red-300'
                : 'bg-sky-50/70 border-sky-200'
            }`}
          >
            <label className="flex items-start gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.consentChecked}
                onChange={handleChange('consentChecked')}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <div className="space-y-1 text-xs">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Mandatory Medical Safety Consent (FR-02) *</span>
                </span>
                <p className="text-slate-600 leading-relaxed">{MEDICAL_SAFETY_DISCLAIMER}</p>
              </div>
            </label>
            {errors.consentChecked && (
              <p className="text-xs text-red-600 font-bold mt-2 pl-7">{errors.consentChecked}</p>
            )}
          </div>

          <Button
            type="submit"
            variant="teal"
            size="lg"
            fullWidth
            loading={isLoading}
            icon={<UserPlus className="w-4 h-4" />}
          >
            Create Account & Open Dashboard
          </Button>
        </form>
      </div>
    </div>
  );
}
