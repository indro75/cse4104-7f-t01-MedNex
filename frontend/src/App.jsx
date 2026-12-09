import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { HealthProvider } from './context/HealthContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import DoctorsPage from './pages/DoctorsPage';
import EmergencyPage from './pages/EmergencyPage';
import FirstAidPage from './pages/FirstAidPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import ReportAnalyzerPage from './pages/ReportAnalyzerPage';
import MedicinesPage from './pages/MedicinesPage';
import FitnessPage from './pages/FitnessPage';
import AdminPage from './pages/AdminPage';
import DesignSystemPage from './pages/DesignSystemPage';
import StateArchitecturePage from './pages/StateArchitecturePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <HealthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />

              {/* Public Authentication Routes */}
              <Route path="login" element={<LoginPage />} />
              <Route path="signup" element={<SignupPage />} />

              {/* Protected Patient / User Routes */}
              <Route
                path="dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Role-Restricted Admin BMDC Governance Route */}
              <Route
                path="admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminPage />
                  </ProtectedRoute>
                }
              />

              {/* Core Clinical, Directory & Emergency Modules */}
              <Route path="symptom-checker" element={<SymptomCheckerPage />} />
              <Route path="doctors" element={<DoctorsPage />} />
              <Route path="emergency" element={<EmergencyPage />} />
              <Route path="hospitals" element={<EmergencyPage />} />
              <Route path="first-aid" element={<FirstAidPage />} />
              <Route path="report-analyzer" element={<ReportAnalyzerPage />} />
              <Route path="medicines" element={<MedicinesPage />} />
              <Route path="medicine-interactions" element={<MedicinesPage />} />
              <Route path="fitness" element={<FitnessPage />} />

              {/* Design System & State Inspector Routes */}
              <Route path="design-system" element={<DesignSystemPage />} />
              <Route path="state-architecture" element={<StateArchitecturePage />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </HealthProvider>
    </AuthProvider>
  );
}
