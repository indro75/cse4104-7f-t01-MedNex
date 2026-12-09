import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  PhoneCall,
  Menu,
  HeartPulse,
  LogOut,
  LogIn,
  ShieldAlert,
  LayoutDashboard,
} from 'lucide-react';
import { BANGLADESH_HOTLINES } from '../../constants/medical';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';

export default function Header({ onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { systemHealth } = useHealth();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'AI Triage', path: '/symptom-checker' },
    { label: 'Doctors', path: '/doctors' },
    { label: 'Emergency', path: '/emergency' },
    { label: 'First Aid', path: '/first-aid' },
    { label: 'Reports', path: '/report-analyzer' },
    { label: 'Medicines', path: '/medicines' },
    { label: 'Vitals', path: '/fitness' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-2">
          {/* 1. MedNex Branding (Top-Left, NFR-06) */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 via-sky-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform duration-200">
                <HeartPulse className="w-6 h-6 text-white stroke-[2.2]" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-slate-900 group-hover:text-sky-700 transition-colors">
                    Med<span className="text-sky-600">Nex</span>
                  </span>
                  <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest bg-sky-100 text-sky-800 px-1.5 py-0.5 rounded border border-sky-200">
                    Khulna
                  </span>
                </div>
                <span className="text-[10px] text-slate-500 font-medium hidden sm:inline -mt-0.5">
                  Clinical Triage & Healthcare
                </span>
              </div>
            </Link>
          </div>

          {/* 2. Desktop Navigation Menu */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-2 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                    isActive
                      ? 'bg-sky-50 text-sky-700 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-sky-600 hover:bg-slate-100/70'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`px-2 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-all ${
                  location.pathname === '/dashboard'
                    ? 'bg-teal-50 text-teal-800 shadow-xs'
                    : 'text-teal-700 hover:bg-teal-50'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5 shrink-0" />
                <span>Dashboard</span>
              </Link>
            )}

            {isAuthenticated && isAdmin && (
              <Link
                to="/admin"
                className={`px-2 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-all ${
                  location.pathname === '/admin'
                    ? 'bg-amber-50 text-amber-800 shadow-xs'
                    : 'text-amber-700 hover:bg-amber-50'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                <span>Admin</span>
              </Link>
            )}
          </nav>

          {/* 3. Right Action Area: API Dot, Auth Controls & 999 Hotline */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Live Backend Health Dot */}
            <div
              className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 ${
                systemHealth.healthy
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
              title={
                systemHealth.healthy
                  ? 'MedNex backend is reachable on port 5000'
                  : 'Backend service in standby mode'
              }
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  systemHealth.healthy ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className="text-[11px] font-semibold">
                {systemHealth.healthy ? 'API Live' : 'Standby'}
              </span>
            </div>

            {/* Auth Controls */}
            {isAuthenticated && user ? (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-sky-50 border border-slate-200 hover:border-sky-300 transition-colors shrink-0"
                  title="Open Patient Dashboard"
                >
                  <div className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {user.name?.charAt(0) || 'P'}
                  </div>
                  <div className="hidden sm:flex flex-col text-left leading-tight">
                    <span className="text-xs font-bold text-slate-800 max-w-[85px] truncate">
                      {user.name?.split(' ')[0]}
                    </span>
                    <span className="text-[10px] text-teal-700 font-bold">
                      {user.blood_group || user.role}
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Log out"
                  aria-label="Log out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs whitespace-nowrap transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 text-sky-600" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs whitespace-nowrap shadow-xs transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {/* Direct 999 Emergency Hotline Action (FR-24) */}
            <a
              href={`tel:${BANGLADESH_HOTLINES.NATIONAL_EMERGENCY}`}
              className="relative group inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs whitespace-nowrap shrink-0 shadow-md shadow-red-600/25 active:scale-95 transition-all duration-150"
              title="Call Bangladesh National Emergency 999"
            >
              <PhoneCall className="w-3.5 h-3.5 animate-pulse shrink-0" />
              <span className="font-extrabold tracking-wide">999 SOS</span>
            </a>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="xl:hidden p-2 rounded-xl text-slate-700 hover:text-sky-600 hover:bg-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
