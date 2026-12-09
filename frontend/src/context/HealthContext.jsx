import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { storage, STORAGE_KEYS } from '../services/storage';
import { checkBackendHealth } from '../services/api';
import { userService } from '../services/userService';
import { useAuth } from './AuthContext';

const HealthContext = createContext(null);

export function HealthProvider({ children }) {
  const { isAuthenticated } = useAuth();

  // 1. System Health Diagnostics State
  const [systemHealth, setSystemHealth] = useState({
    loading: true,
    healthy: false,
    status: 'Checking...',
    uptimeSeconds: null,
    services: {},
    databaseDetails: {},
    error: null,
    lastChecked: null,
  });

  // 2. Longitudinal Patient Health Timeline & Activities Log (FR-41)
  const [healthTimeline, setHealthTimeline] = useState([]);
  const [timelineLoading, setTimelineLoading] = useState(false);

  const refreshHealth = useCallback(async () => {
    setSystemHealth((prev) => ({ ...prev, loading: true }));
    const result = await checkBackendHealth();
    setSystemHealth({
      loading: false,
      healthy: result.healthy,
      status: result.status,
      uptimeSeconds: result.uptimeSeconds,
      services: result.services || {},
      databaseDetails: result.databaseDetails || {},
      error: result.error,
      lastChecked: new Date().toISOString(),
    });
  }, []);

  const syncTimelineFromBackend = useCallback(async () => {
    if (!isAuthenticated) {
      const cached = storage.getItem(STORAGE_KEYS.HEALTH_TIMELINE);
      if (Array.isArray(cached) && cached.length > 0) {
        setHealthTimeline(cached);
      } else {
        const initialEntry = {
          id: 'activity-init',
          type: 'account_created',
          title: 'MedNex Health Portal Initialized',
          summary: 'Primary clinical context configured for Khulna Division healthcare network.',
          tag: 'System',
          severity: 'neutral',
          timestamp: new Date().toISOString(),
        };
        setHealthTimeline([initialEntry]);
        storage.setItem(STORAGE_KEYS.HEALTH_TIMELINE, [initialEntry]);
      }
      return;
    }

    setTimelineLoading(true);
    const res = await userService.getActivities();
    if (res.success && Array.isArray(res.data?.activities)) {
      const backendActivities = res.data.activities.map((a) => ({
        ...a,
        severity: normalizeSeverityForBadge(a.severity),
      }));
      setHealthTimeline(backendActivities);
      storage.setItem(STORAGE_KEYS.HEALTH_TIMELINE, backendActivities);
    } else {
      const cached = storage.getItem(STORAGE_KEYS.HEALTH_TIMELINE);
      if (Array.isArray(cached)) {
        setHealthTimeline(cached);
      }
    }
    setTimelineLoading(false);
  }, [isAuthenticated]);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  useEffect(() => {
    syncTimelineFromBackend();
  }, [syncTimelineFromBackend]);

  /**
   * Record a client-side clinical activity (e.g. Symptom Triage / Report OCR)
   */
  const logHealthActivity = useCallback(
    ({ type, title, summary, tag = 'Clinical', severity = 'info' }) => {
      const newEntry = {
        id: `activity-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        type,
        title,
        summary,
        tag,
        severity,
        timestamp: new Date().toISOString(),
      };

      setHealthTimeline((prev) => {
        const updated = [newEntry, ...prev];
        storage.setItem(STORAGE_KEYS.HEALTH_TIMELINE, updated);
        return updated;
      });

      return newEntry;
    },
    []
  );

  const clearTimeline = useCallback(() => {
    setHealthTimeline([]);
    storage.removeItem(STORAGE_KEYS.HEALTH_TIMELINE);
  }, []);

  /**
   * Export patient health timeline via backend /api/users/activities/export (or local fallback) (FR-41)
   */
  const exportTimelineJson = useCallback(
    async (patientName = 'Patient') => {
      let exportData = null;

      if (isAuthenticated) {
        const res = await userService.exportActivities();
        if (res.success && res.data) {
          exportData = res.data;
        }
      }

      if (!exportData) {
        exportData = {
          platform: 'MedNex Healthcare Platform',
          exportTimestamp: new Date().toISOString(),
          patientName,
          regionalContext: 'Khulna Division, Bangladesh',
          totalRecords: healthTimeline.length,
          activities: healthTimeline,
          disclaimer:
            'MedNex provides clinical triage support and health literacy records, not formal hospital EHR medical diagnoses.',
        };
      }

      const dataStr =
        'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(exportData, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `mednex_health_timeline_${Date.now()}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      return exportData;
    },
    [isAuthenticated, healthTimeline]
  );

  const value = {
    systemHealth,
    healthTimeline,
    timelineLoading,
    refreshHealth,
    syncTimelineFromBackend,
    logHealthActivity,
    clearTimeline,
    exportTimelineJson,
  };

  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>;
}

function normalizeSeverityForBadge(sev) {
  const s = String(sev || '').toLowerCase();
  if (s === 'emergency' || s === 'severe') return 'emergency';
  if (s === 'critical' || s === 'high') return 'critical';
  if (s === 'moderate' || s === 'warning') return 'warning';
  if (s === 'normal' || s === 'success') return 'success';
  if (s === 'info' || s === 'low') return 'primary';
  return 'neutral';
}

export function useHealth() {
  const context = useContext(HealthContext);
  if (!context) {
    throw new Error('useHealth must be used within a HealthProvider');
  }
  return context;
}

export default HealthContext;
