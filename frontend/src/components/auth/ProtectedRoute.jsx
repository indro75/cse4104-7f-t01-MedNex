import React from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { ShieldAlert, Lock, ArrowLeft, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Spinner, Button } from '../common';

/**
 * Route Guard protecting authenticated & role-restricted routes (/dashboard, /profile, /admin)
 */
export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { isAuthenticated, isLoading, user, role } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-slate-500">
        <Spinner size="lg" />
        <p className="text-sm font-medium">Verifying MedNex clinical session...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          authNotice: 'Authentication required. Please sign in to access this MedNex clinical page.',
        }}
      />
    );
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shadow-xs border border-red-200">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider bg-red-50 text-red-700 px-3 py-1 rounded-full border border-red-200">
            <Lock className="w-3.5 h-3.5" />
            <span>403 • Unauthorized Role Access</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Restricted Governance Area
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your active session is signed in as <strong className="text-slate-900 capitalize">{role}</strong>, whereas this route requires{' '}
            <strong className="text-slate-900 uppercase">{allowedRoles.join(' or ')}</strong> authorization.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/dashboard">
            <Button variant="primary" icon={<ArrowLeft className="w-4 h-4" />}>
              Return to Dashboard
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" icon={<LogIn className="w-4 h-4" />}>
              Switch Account Role
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
