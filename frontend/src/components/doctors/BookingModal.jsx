import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Calendar,
  CheckCircle2,
  MapPin,
  Clock,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { Modal, Button, Input, Textarea, Alert, Badge } from '../common';
import { useAuth } from '../../context/AuthContext';
import { useHealth } from '../../context/HealthContext';
import { appointmentService } from '../../services/appointmentService';

/**
 * Chamber Serial Booking Modal (FR-16, FR-17, UC-05)
 */
export default function BookingModal({ doctor, isOpen, onClose, onSuccess }) {
  const { user, isAuthenticated, demoLogin } = useAuth();
  const { syncTimelineFromBackend, logHealthActivity } = useHealth();

  const todayStr = new Date().toISOString().split('T')[0];

  const [appointmentDate, setAppointmentDate] = useState(todayStr);
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [symptomSummary, setSymptomSummary] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedTicket, setConfirmedTicket] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setConfirmedTicket(null);
      setApiError(null);
      setErrors({});
      setAppointmentDate(todayStr);
      if (user) {
        setPatientName(user.name || '');
        setPatientPhone(user.phone || '');
        setPatientAge(user.age !== undefined && user.age !== null ? String(user.age) : '');
      }
    }
  }, [isOpen, user, todayStr]);

  if (!doctor) return null;

  const validate = () => {
    const errs = {};
    if (!appointmentDate || !/^\d{4}-\d{2}-\d{2}$/.test(appointmentDate)) {
      errs.appointmentDate = 'Please select a valid date (YYYY-MM-DD).';
    } else if (appointmentDate < todayStr) {
      errs.appointmentDate = 'Appointment date cannot be in the past.';
    }
    if (!patientName || patientName.trim().length < 2) {
      errs.patientName = 'Patient name must be at least 2 characters.';
    }
    if (!patientPhone || patientPhone.trim().length < 7) {
      errs.patientPhone = 'Valid contact phone number is required.';
    }
    const ageNum = Number(patientAge);
    if (!patientAge || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 125) {
      errs.patientAge = 'Age must be an integer between 0 and 125.';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;

    setSubmitting(true);
    const res = await appointmentService.bookAppointment({
      doctor_id: doctor.id,
      appointment_date: appointmentDate,
      patient_name: patientName.trim(),
      patient_phone: patientPhone.trim(),
      patient_age: Number(patientAge),
      symptom_summary: symptomSummary.trim(),
    });
    setSubmitting(false);

    if (res.success && res.data?.appointment) {
      setConfirmedTicket(res.data.appointment);
      logHealthActivity({
        type: 'appointment',
        title: `Serial #${res.data.appointment.serial_number} Booked — ${doctor.name}`,
        summary: `${doctor.specialty} at ${res.data.appointment.hospital_or_chamber} on ${res.data.appointment.appointment_date} (${res.data.appointment.estimated_time}).`,
        tag: doctor.specialty,
        severity: 'success',
      });
      syncTimelineFromBackend();
      if (onSuccess) onSuccess(res.data.appointment);
    } else {
      setApiError(res.error || 'Could not complete serial reservation.');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={confirmedTicket ? 'Chamber Serial Confirmed!' : 'Reserve Chamber Serial'}
      subtitle={`${doctor.name} • ${doctor.specialty}`}
      icon={
        confirmedTicket ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        ) : (
          <Stethoscope className="w-5 h-5 text-sky-600" />
        )
      }
      size="md"
    >
      {confirmedTicket ? (
        <div className="space-y-5">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                Digital Serial Ticket
              </span>
              <span className="font-mono text-xs bg-emerald-400/20 text-emerald-100 px-2 py-0.5 rounded border border-emerald-300/30">
                {confirmedTicket.status || 'Confirmed'}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-extrabold tracking-tight">
                Serial #{confirmedTicket.serial_number}
              </span>
              <span className="text-sm text-sky-100 font-semibold">
                Est. {confirmedTicket.estimated_time}
              </span>
            </div>

            <div className="pt-2 border-t border-white/20 text-xs space-y-1 text-sky-50">
              <p>
                <strong>Doctor:</strong> {confirmedTicket.doctor_name} ({confirmedTicket.specialty})
              </p>
              <p>
                <strong>Chamber:</strong> {confirmedTicket.hospital_or_chamber}
              </p>
              <p>
                <strong>Date:</strong> {confirmedTicket.appointment_date} • <strong>Patient:</strong>{' '}
                {confirmedTicket.patient_name} ({confirmedTicket.patient_age} yrs)
              </p>
            </div>
          </div>

          <Alert variant="info" title="Chamber Fee Reminder">
            Consultation fee (৳{doctor.consultation_fee}) is settled directly at the chamber reception desk upon arrival.
          </Alert>

          <div className="flex items-center justify-end gap-2.5">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Link to="/dashboard" onClick={onClose}>
              <Button variant="teal">View on My Dashboard</Button>
            </Link>
          </div>
        </div>
      ) : !isAuthenticated ? (
        <div className="space-y-4">
          <Alert variant="warning" title="Sign In Required for Serial Booking">
            To issue a verified chamber serial number linked to your patient health timeline, please sign in or use our 1-Click Demo Patient account.
          </Alert>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
            <div className="font-bold text-slate-900">{doctor.name}</div>
            <div className="text-slate-600">{doctor.chamber_address}</div>
            <div className="text-slate-500">
              Visiting: {doctor.visiting_days} ({doctor.visiting_hours}) • Fee: ৳{doctor.consultation_fee}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="teal"
              onClick={() => demoLogin('patient')}
            >
              1-Click Demo Patient Login
            </Button>
            <Link to="/login" state={{ from: '/doctors' }} onClick={onClose}>
              <Button variant="primary" icon={<LogIn className="w-4 h-4" />}>
                Go to Login
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Doctor Schedule Card */}
          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <Badge variant="verified" size="xs" icon={<ShieldCheck className="w-3 h-3" />}>
                BMDC {doctor.bmdc_reg_no}
              </Badge>
              <span className="font-extrabold text-sky-900">Fee: ৳{doctor.consultation_fee}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-700 font-medium">
              <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>{doctor.chamber_address}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0" />
              <span>
                {doctor.visiting_days} • {doctor.visiting_hours}
              </span>
            </div>
          </div>

          {apiError && (
            <Alert variant="critical" title="Booking Failed">
              {apiError}
            </Alert>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Appointment Date"
              type="date"
              min={todayStr}
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              error={errors.appointmentDate}
              required
              icon={<Calendar className="w-4 h-4" />}
            />
            <Input
              label="Patient Age"
              type="number"
              min="0"
              max="125"
              placeholder="e.g. 34"
              value={patientAge}
              onChange={(e) => setPatientAge(e.target.value)}
              error={errors.patientAge}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Patient Full Name"
              placeholder="Full name"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              error={errors.patientName}
              required
            />
            <Input
              label="Contact Phone"
              placeholder="017XXXXXXXX"
              value={patientPhone}
              onChange={(e) => setPatientPhone(e.target.value)}
              error={errors.patientPhone}
              required
            />
          </div>

          <Textarea
            label="Reason / Symptom Summary (Optional)"
            rows={2}
            placeholder="Brief note for the doctor (e.g. Occasional palpitations for 3 days)"
            value={symptomSummary}
            onChange={(e) => setSymptomSummary(e.target.value)}
          />

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" variant="teal" loading={submitting}>
              Confirm Serial Reservation
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
