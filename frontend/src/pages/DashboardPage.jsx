import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Stethoscope,
  FileText,
  Pill,
  HeartPulse,
  Scale,
  Calendar,
  Clock,
  MapPin,
  Download,
  User,
  ShieldAlert,
  ArrowRight,
  Trash2,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useHealth } from '../context/HealthContext';
import { appointmentService } from '../services/appointmentService';
import { fitnessService } from '../services/fitnessService';
import { Badge, Button, Card, Alert, ConfirmDialog, SkeletonCard } from '../components/common';

export default function DashboardPage() {
  const { user, role, isAdmin, isDoctor } = useAuth();
  const { healthTimeline, syncTimelineFromBackend, exportTimelineJson } = useHealth();

  const [appointments, setAppointments] = useState([]);
  const [doctorQueue, setDoctorQueue] = useState([]);
  const [latestBmi, setLatestBmi] = useState(null);
  const [loadingData, setLoadingData] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    try {
      const promises = [
        appointmentService.getMyAppointments(),
        fitnessService.getBmiHistory(),
        syncTimelineFromBackend(),
      ];

      if (isDoctor || isAdmin) {
        promises.push(appointmentService.getDoctorQueue('doc-a-48291'));
      }

      const [aptRes, bmiRes, , queueRes] = await Promise.all(promises);

      if (aptRes?.success && Array.isArray(aptRes.data?.appointments)) {
        setAppointments(aptRes.data.appointments);
      }

      if (bmiRes?.success && Array.isArray(bmiRes.data?.history) && bmiRes.data.history.length > 0) {
        setLatestBmi(bmiRes.data.history[0]);
      }

      if (queueRes?.success && Array.isArray(queueRes.data?.appointments)) {
        setDoctorQueue(queueRes.data.appointments);
      }
    } catch (err) {
      console.warn('Dashboard load notice:', err);
    } finally {
      setLoadingData(false);
    }
  }, [isDoctor, isAdmin, syncTimelineFromBackend]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    const res = await appointmentService.cancelAppointment(cancelTarget.id);
    setCancelling(false);

    if (res.success) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === cancelTarget.id ? { ...a, status: 'Cancelled' } : a))
      );
      setFeedback({
        type: 'success',
        message: `Appointment Serial #${cancelTarget.serial_number} with ${cancelTarget.doctor_name} has been cancelled.`,
      });
      syncTimelineFromBackend();
    } else {
      setFeedback({
        type: 'critical',
        message: res.error || 'Failed to cancel appointment.',
      });
    }
    setCancelTarget(null);
  };

  const activeAppointments = appointments.filter((a) => a.status === 'Confirmed');
  const activeTicket = activeAppointments[0] || null;

  const quickServices = [
    {
      title: 'AI Symptom Triage',
      sub: 'Check Symptoms →',
      desc: 'SVG Body Map & <50ms Red-Flag Guard',
      path: '/symptom-checker',
      icon: Activity,
      color: 'text-sky-600 bg-sky-50',
    },
    {
      title: 'Khulna Doctors',
      sub: 'Book Serial →',
      desc: 'Verified BMDC specialists & Leaflet Map',
      path: '/doctors',
      icon: Stethoscope,
      color: 'text-teal-600 bg-teal-50',
    },
    {
      title: 'Lab Report Analyzer',
      sub: 'Upload Report →',
      desc: 'CBC, Lipid & LFT Biomarker Ranges',
      path: '/report-analyzer',
      icon: FileText,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      title: 'Bangladeshi Medicines',
      sub: 'Drug & Interaction Check →',
      desc: 'Square/Beximco pricing & contraindications',
      path: '/medicines',
      icon: Pill,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      title: 'First Aid & CPR',
      sub: '110 BPM Audio Guide →',
      desc: 'Burns, Bleeding, Choking & Metronome',
      path: '/first-aid',
      icon: HeartPulse,
      color: 'text-rose-600 bg-rose-50',
    },
    {
      title: 'BMI Score & Vitals',
      sub: latestBmi ? `${latestBmi.bmi} • ${latestBmi.category}` : 'Calculate BMI →',
      desc: 'WHO BMI score & Recharts curve',
      path: '/fitness',
      icon: Scale,
      color: 'text-violet-600 bg-violet-50',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Personalized Welcome Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="primary" size="xs">
              {role.toUpperCase()} PORTAL
            </Badge>
            <Badge variant="emergency" size="xs">
              Blood: {user?.blood_group || 'Unspecified'}
            </Badge>
            <Badge variant="neutral" size="xs">
              {user?.city || 'Khulna'} Division
            </Badge>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome, {user?.name || 'Patient'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your active chamber serials, review clinical timeline logs, and navigate Khulna care services.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            icon={<RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />}
            onClick={loadDashboardData}
          >
            Refresh
          </Button>
          <Link to="/profile">
            <Button variant="outline" size="sm" icon={<User className="w-3.5 h-3.5" />}>
              Clinical Profile
            </Button>
          </Link>
          {isAdmin && (
            <Link to="/admin">
              <Button variant="primary" size="sm" icon={<ShieldAlert className="w-3.5 h-3.5" />}>
                Admin BMDC Panel
              </Button>
            </Link>
          )}
        </div>
      </div>

      {feedback && (
        <Alert
          variant={feedback.type}
          title={feedback.type === 'success' ? 'Action Completed' : 'Notice'}
          dismissible
          onDismiss={() => setFeedback(null)}
        >
          {feedback.message}
        </Alert>
      )}

      {/* Active Chamber Serial Ticket Pill (FR-18) */}
      {loadingData ? (
        <SkeletonCard />
      ) : activeTicket ? (
        <div className="rounded-2xl bg-gradient-to-r from-teal-600 via-teal-700 to-sky-700 text-white p-5 sm:p-6 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest bg-white/20 px-2.5 py-0.5 rounded-full">
              Active Chamber Serial Ticket (FR-18)
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              Serial #{activeTicket.serial_number} • {activeTicket.doctor_name} ({activeTicket.specialty})
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-teal-50">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {activeTicket.hospital_or_chamber}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {activeTicket.appointment_date}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-bold text-white">
                <Clock className="w-3.5 h-3.5" />
                Est. {activeTicket.estimated_time}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCancelTarget(activeTicket)}
              className="bg-white text-red-700 hover:bg-red-50 border-white font-bold"
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Cancel Serial
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-bold text-slate-900 text-base">No Active Chamber Serial Reservations</h2>
            <p className="text-xs text-slate-600">
              Need to consult a BMDC-registered specialist in Khulna? Reserve a sequential serial online.
            </p>
          </div>
          <Link to="/doctors" className="shrink-0">
            <Button variant="teal" size="sm" icon={<Stethoscope className="w-4 h-4" />}>
              Find Doctors & Book Serial
            </Button>
          </Link>
        </div>
      )}

      {/* 6 Quick Service Cards (Matches Wireframe 04) */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Clinical Quick Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickServices.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.path}
                to={svc.path}
                className="group p-5 rounded-2xl bg-white border border-slate-200 hover:border-sky-300 shadow-2xs hover:shadow-md transition-all flex items-start gap-4"
              >
                <div className={`p-3 rounded-xl shrink-0 ${svc.color} group-hover:scale-105 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-sky-700 transition-colors">
                    {svc.title}
                  </h3>
                  <p className="text-xs font-bold text-sky-600">{svc.sub}</p>
                  <p className="text-[11px] text-slate-500 line-clamp-1">{svc.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Doctor Chamber Queue Widget (Visible to Doctor / Admin Role — UC-12) */}
      {(isDoctor || isAdmin) && (
        <Card
          title="Doctor Chamber Serial Queue (UC-12)"
          subtitle="Prof. Dr. M. A. Hasan (doc-a-48291)"
          icon={<Stethoscope className="w-5 h-5 text-teal-600" />}
          badge={<Badge variant="teal">{doctorQueue.length} Queued</Badge>}
        >
          {doctorQueue.length === 0 ? (
            <p className="text-xs text-slate-500">No patients currently queued in this chamber.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">Serial</th>
                    <th className="py-2 px-3">Patient</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Est. Time</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {doctorQueue.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3 font-bold text-sky-700">#{item.serial_number}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900">
                        {item.patient_name} ({item.patient_age}y)
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{item.appointment_date}</td>
                      <td className="py-2.5 px-3 text-slate-600">{item.estimated_time}</td>
                      <td className="py-2.5 px-3">
                        <Badge variant={item.status === 'Confirmed' ? 'success' : 'neutral'} size="xs">
                          {item.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* Appointments History + Recent Health Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Appointments List */}
        <div className="lg:col-span-5">
          <Card
            title="My Chamber Appointments"
            subtitle="Live backend reservations (/api/appointments/my)"
            icon={<Calendar className="w-5 h-5 text-sky-600" />}
            badge={<Badge variant="primary">{appointments.length} Total</Badge>}
          >
            {appointments.length === 0 ? (
              <div className="text-center py-6 space-y-2">
                <p className="text-xs text-slate-500">No appointments booked yet.</p>
                <Link to="/doctors" className="text-xs font-bold text-sky-600 hover:underline inline-flex items-center gap-1">
                  <span>Browse Verified Doctors</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        Serial #{apt.serial_number} • {apt.doctor_name}
                      </span>
                      <Badge
                        variant={apt.status === 'Confirmed' ? 'success' : 'neutral'}
                        size="xs"
                      >
                        {apt.status}
                      </Badge>
                    </div>
                    <p className="text-slate-600">{apt.specialty} • {apt.hospital_or_chamber}</p>
                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>{apt.appointment_date} • {apt.estimated_time}</span>
                      {apt.status === 'Confirmed' && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(apt)}
                          className="text-red-600 hover:text-red-800 font-bold"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Recent Health Activity Timeline */}
        <div className="lg:col-span-7">
          <Card
            title="Recent Health Activity Timeline (FR-41)"
            subtitle="Synced with /api/users/activities"
            icon={<Activity className="w-5 h-5 text-teal-600" />}
            action={
              <Button
                variant="outline"
                size="sm"
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={() => exportTimelineJson(user?.name)}
              >
                Export JSON
              </Button>
            }
          >
            {healthTimeline.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No recent health activity entries recorded.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                {healthTimeline.slice(0, 8).map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Badge variant={item.severity || 'neutral'} size="xs">
                          {item.tag || item.type}
                        </Badge>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                          {item.title}
                        </h4>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 shrink-0">
                        {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Appointment Cancellation Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        loading={cancelling}
        title="Cancel Chamber Serial?"
        message={
          cancelTarget
            ? `Are you sure you want to cancel Serial #${cancelTarget.serial_number} with ${cancelTarget.doctor_name} on ${cancelTarget.appointment_date}?`
            : ''
        }
        confirmText="Yes, Cancel Serial"
        cancelText="Keep Appointment"
      />
    </div>
  );
}
