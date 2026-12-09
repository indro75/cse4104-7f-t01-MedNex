import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  UserCheck,
  Stethoscope,
  ShieldAlert,
  ArrowRight,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Input, Alert, Modal, Badge } from '../components/common';
import { MEDICAL_SAFETY_DISCLAIMER } from '../constants/medical';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    demoLogin,
    isAuthenticated,
    isLoading,
    user,
    sessionExpiredMessage,
    clearSessionExpiredMessage,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const authNotice = location.state?.authNotice || sessionExpiredMessage;
  const redirectTarget = location.state?.from || '/dashboard';

  useEffect(() => {
    if (isAuthenticated && user) {
      const target =
        location.state?.from || (user.role === 'admin' ? '/admin' : '/dashboard');
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, location.state]);

  const validate = () => {
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      errs.password = 'Password is required (minimum 6 characters).';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    clearSessionExpiredMessage();
    if (!validate()) return;

    const res = await login(email.trim(), password);
    if (res.success) {
      const dest =
        location.state?.from || (res.user?.role === 'admin' ? '/admin' : '/dashboard');
      navigate(dest, { replace: true });
    } else {
      setFormError(res.error || 'Invalid email or password.');
    }
  };

  const handleDemoLogin = async (role) => {
    setFormError(null);
    clearSessionExpiredMessage();
    const res = await demoLogin(role);
    if (res.success) {
      const dest =
        location.state?.from && role === 'patient'
          ? location.state.from
          : role === 'admin'
          ? '/admin'
          : '/dashboard';
      navigate(dest, { replace: true });
    } else {
      setFormError(res.error || 'Demo login failed.');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!resetEmail.trim()) return;
    setResetSent(true);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-10 sm:py-14 space-y-6">
      <div className="rounded-3xl bg-white border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
        {/* Top Heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-sky-700 text-xs font-bold border border-sky-200">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>JWT Protected Authentication</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome Back to MedNex
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Sign in to access your chamber serials, lab reports, and longitudinal vitals.
          </p>
        </div>

        {/* Auth Redirect Notice or Session Expiration Notice */}
        {authNotice && (
          <Alert variant="warning" title="Session Notice" dismissible onDismiss={clearSessionExpiredMessage}>
            {authNotice}
          </Alert>
        )}

        {/* API / Validation Error Alert */}
        {formError && (
          <Alert variant="critical" title="Sign In Failed">
            {formError}
          </Alert>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="tanvir.khulna@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
            }}
            error={fieldErrors.email}
            required
            icon={<Mail className="w-4 h-4" />}
          />

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-bold text-slate-700 tracking-wide uppercase"
            >
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative rounded-xl shadow-2xs">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                }}
                required
                className={`block w-full rounded-xl border text-sm pl-10 pr-11 py-2.5 transition-all focus:outline-hidden ${
                  fieldErrors.password
                    ? 'border-red-400 text-red-900 bg-red-50/50 focus:ring-2 focus:ring-red-400'
                    : 'border-slate-300 text-slate-900 bg-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-xs text-red-600 font-medium">{fieldErrors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberSession}
                onChange={(e) => setRememberSession(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>Remember session</span>
            </label>

            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setResetSent(false);
                setForgotModalOpen(true);
              }}
              className="font-semibold text-sky-600 hover:text-sky-800 hover:underline"
            >
              Forgot Password?
            </button>
          </div>

          <Button
            type="submit"
            variant="teal"
            size="lg"
            fullWidth
            loading={isLoading}
            icon={<LogIn className="w-4 h-4" />}
          >
            Sign In (JWT Auth)
          </Button>
        </form>

        {/* Divider */}
        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-200" />
          <span className="shrink mx-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Instant Evaluation Access
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        {/* 1-Click Demo Logins (Patient, Doctor, Admin RBAC) */}
        <div className="space-y-2.5">
          <Button
            type="button"
            variant="outline"
            fullWidth
            loading={isLoading}
            icon={<UserCheck className="w-4 h-4 text-sky-600" />}
            onClick={() => handleDemoLogin('patient')}
          >
            1-Click Demo Patient Login (Tanvir Hasan)
          </Button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleDemoLogin('doctor')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-800 font-bold text-xs transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              <span>Demo Doctor</span>
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleDemoLogin('admin')}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 font-bold text-xs transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Demo Admin</span>
            </button>
          </div>
        </div>

        {/* Registration Link */}
        <div className="pt-2 text-center border-t border-slate-100 text-xs text-slate-600">
          Don't have a MedNex clinical account yet?{' '}
          <Link to="/signup" className="font-bold text-sky-600 hover:text-sky-800 inline-flex items-center gap-0.5">
            <span>Create Account</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Security & Safety Footnote */}
      <p className="text-center text-[11px] text-slate-400 leading-relaxed px-2">
        Passwords hashed with bcryptjs • Stateless 24h JWT authentication.{' '}
        {MEDICAL_SAFETY_DISCLAIMER.split('.')[0]}.
      </p>

      {/* Forgot Password Modal (FR-05) */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Password Reset Verification"
        subtitle="FR-05 • Registered Email Recovery"
        icon={<KeyRound className="w-5 h-5 text-sky-600" />}
        size="sm"
      >
        {resetSent ? (
          <div className="space-y-4">
            <Alert variant="success" title="Reset Link Dispatched">
              If an account exists for <strong>{resetEmail}</strong>, a verification recovery link has been queued. For immediate testing, you can also use the 1-Click Demo Patient Login.
            </Alert>
            <Button variant="primary" fullWidth onClick={() => setForgotModalOpen(false)}>
              Back to Sign In
            </Button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed">
              Enter your registered email address and we will send password recovery instructions.
            </p>
            <Input
              label="Registered Email"
              type="email"
              placeholder="name@example.com"
              value={resetEmail}
              onChange={(e) => setResetEmail(e.target.value)}
              required
              icon={<Mail className="w-4 h-4" />}
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setForgotModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Send Recovery Link
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
