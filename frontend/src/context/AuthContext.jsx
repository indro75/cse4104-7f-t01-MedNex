import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';
import { storage, STORAGE_KEYS } from '../services/storage';

const AuthContext = createContext(null);

const OFFLINE_DEMO_PROFILES = {
  patient: {
    id: 'demo-user-khulna',
    name: 'Tanvir Hasan',
    email: 'demo.patient@mednex.org',
    role: 'patient',
    phone: '01711000000',
    age: 34,
    gender: 'Male',
    blood_group: 'B+',
    city: 'Khulna',
    emergency_contact: '01811000000',
    allergies: ['Penicillin', 'Dust'],
    chronic_conditions: ['Mild Asthma'],
  },
  doctor: {
    id: 'doctor-user-hasan',
    name: 'Prof. Dr. M. A. Hasan',
    email: 'dr.hasan@mednex.org',
    role: 'doctor',
    phone: '+8801711223344',
    age: 52,
    gender: 'Male',
    blood_group: 'A+',
    city: 'Khulna',
    emergency_contact: '041-761535',
    allergies: [],
    chronic_conditions: [],
  },
  admin: {
    id: 'admin-user-khulna',
    name: 'System Admin (BMDC Governance)',
    email: 'admin@mednex.org',
    role: 'admin',
    phone: '01700000001',
    age: 38,
    gender: 'Male',
    blood_group: 'O+',
    city: 'Khulna',
    emergency_contact: '999',
    allergies: [],
    chronic_conditions: [],
  },
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState(null);

  // Initialize authentication state on boot
  useEffect(() => {
    async function initAuth() {
      try {
        const storedToken = storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const cachedUser = storage.getItem(STORAGE_KEYS.AUTH_USER);

        if (storedToken) {
          setToken(storedToken);
          if (cachedUser) {
            setUser(cachedUser);
          }

          // Verify active session with backend
          const res = await authService.getProfile();
          if (res.success && res.data?.user) {
            setUser(res.data.user);
          } else if (res.status === 401) {
            storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
            storage.removeItem(STORAGE_KEYS.AUTH_USER);
            setUser(null);
            setToken(null);
          }
        }
      } catch (err) {
        console.warn('Auth initialization fallback:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  // Listen for global 401 token revocation / expiration events from API interceptor
  useEffect(() => {
    const handleUnauthorized = (event) => {
      storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
      storage.removeItem(STORAGE_KEYS.AUTH_USER);
      setUser(null);
      setToken(null);
      setSessionExpiredMessage(
        event?.detail?.message || 'Your session has expired. Please sign in again.'
      );
    };

    window.addEventListener('mednex:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('mednex:unauthorized', handleUnauthorized);
  }, []);

  const clearSessionExpiredMessage = useCallback(() => {
    setSessionExpiredMessage(null);
  }, []);

  /**
   * Standard Email + Password Login (FR-03)
   */
  const login = async (email, password) => {
    setIsLoading(true);
    setError(null);
    setSessionExpiredMessage(null);
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setToken(res.data.token);
        return { success: true, user: res.data.user };
      }
      const msg = res.error || 'Invalid email or password.';
      setError(msg);
      return { success: false, error: msg, errors: res.errors };
    } catch (err) {
      const msg = err.message || 'An unexpected error occurred during login.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Register new patient account with mandatory Medical Safety Disclaimer consent (FR-01, FR-02)
   */
  const register = async (userData) => {
    setIsLoading(true);
    setError(null);
    setSessionExpiredMessage(null);
    try {
      const res = await authService.register(userData);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setToken(res.data.token);
        return { success: true, user: res.data.user };
      }
      const msg = res.error || 'Registration failed.';
      setError(msg);
      return { success: false, error: msg, errors: res.errors };
    } catch (err) {
      const msg = err.message || 'Registration error occurred.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 1-Click Role Demo Login ('patient' | 'doctor' | 'admin')
   */
  const demoLogin = async (role = 'patient') => {
    setIsLoading(true);
    setError(null);
    setSessionExpiredMessage(null);
    try {
      const res = await authService.demoLogin(role);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        setToken(res.data.token);
        return { success: true, user: res.data.user, isDemo: true };
      }

      // Offline fallback if backend server is stopped (NFR-16)
      const fallbackUser = OFFLINE_DEMO_PROFILES[role] || OFFLINE_DEMO_PROFILES.patient;
      const offlineToken = `offline-demo-${role}-jwt-token`;
      setUser(fallbackUser);
      setToken(offlineToken);
      storage.setItem(STORAGE_KEYS.AUTH_USER, fallbackUser);
      storage.setItem(STORAGE_KEYS.AUTH_TOKEN, offlineToken);
      return { success: true, user: fallbackUser, isDemo: true, isOffline: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Update clinical profile metadata (FR-06)
   */
  const updateProfile = async (profileData) => {
    setIsLoading(true);
    try {
      const res = await authService.updateProfile(profileData);
      if (res.success && res.data?.user) {
        setUser(res.data.user);
        return { success: true, user: res.data.user };
      }
      return { success: false, error: res.error, errors: res.errors };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Log out and revoke active JWT session token (FR-04)
   */
  const logout = async () => {
    setIsLoading(true);
    await authService.logout();
    setUser(null);
    setToken(null);
    setError(null);
    setIsLoading(false);
  };

  const role = user?.role || 'patient';

  const value = {
    user,
    token,
    role,
    isAdmin: role === 'admin',
    isDoctor: role === 'doctor',
    isAuthenticated: Boolean(user && token),
    isLoading,
    error,
    sessionExpiredMessage,
    clearSessionExpiredMessage,
    login,
    register,
    demoLogin,
    updateProfile,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
