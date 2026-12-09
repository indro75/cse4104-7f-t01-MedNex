import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  UserPlus,
  CheckCircle2,
  Building2,
  Stethoscope,
  Ambulance,
  Pill,
  AlertTriangle,
} from 'lucide-react';
import { doctorService } from '../services/doctorService';
import { healthService } from '../services/healthService';
import { KHULNA_AREAS } from '../constants/medical';
import { Badge, Button, Card, Input, Select, Alert, Modal } from '../components/common';

export default function AdminPage() {
  const [doctors, setDoctors] = useState([]);
  const [registry, setRegistry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [newDoc, setNewDoc] = useState({
    name: '',
    degrees: '',
    specialty: 'General Medicine',
    designation: 'Consultant',
    hospital: 'Khulna Medical College Hospital (KMCH)',
    bmdc_reg_no: '',
    experience_years: '8',
    chamber_address: '',
    area: 'Boyra',
    consultation_fee: '800',
    visiting_hours: '5:00 PM - 9:00 PM',
    visiting_days: 'Sat - Thu',
    phone: '+88017',
    latitude: '22.845',
    longitude: '89.540',
  });
  const [docErrors, setDocErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    const [docRes, seedRes] = await Promise.all([
      doctorService.listDoctors(),
      healthService.getSeedStatus(),
    ]);
    if (docRes.success && Array.isArray(docRes.data?.doctors)) {
      setDoctors(docRes.data.doctors);
    }
    if (seedRes.success && seedRes.data?.registry) {
      setRegistry(seedRes.data.registry);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleVerify = async (doc) => {
    const nextState = !doc.verified;
    const res = await doctorService.verifyDoctor(doc.id, nextState);
    if (res.success && res.data?.doctor) {
      setDoctors((prev) =>
        prev.map((d) => (d.id === doc.id ? res.data.doctor : d))
      );
      setFeedback({
        type: 'success',
        message: `${doc.name} (BMDC ${doc.bmdc_reg_no}) verification updated to ${nextState ? 'Verified' : 'Pending Audit'}.`,
      });
    } else {
      setFeedback({
        type: 'critical',
        message: res.error || 'Could not update verification status.',
      });
    }
  };

  const validateNewDoctor = () => {
    const errs = {};
    if (newDoc.name.trim().length < 3) errs.name = 'Doctor name is required (min 3 chars).';
    if (newDoc.degrees.trim().length < 2) errs.degrees = 'Medical degrees are required.';
    if (!newDoc.bmdc_reg_no.trim()) errs.bmdc_reg_no = 'BMDC Registration No. is required.';
    if (newDoc.chamber_address.trim().length < 4) errs.chamber_address = 'Chamber address is required.';
    if (newDoc.phone.trim().length < 7) errs.phone = 'Valid contact phone is required.';
    setDocErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    if (!validateNewDoctor()) return;

    setSubmitting(true);
    const res = await doctorService.createDoctor({
      ...newDoc,
      experience_years: Number(newDoc.experience_years) || 5,
      consultation_fee: Number(newDoc.consultation_fee) || 700,
      latitude: Number(newDoc.latitude) || 22.845,
      longitude: Number(newDoc.longitude) || 89.54,
    });
    setSubmitting(false);

    if (res.success && res.data?.doctor) {
      setDoctors((prev) => [res.data.doctor, ...prev]);
      setAddModalOpen(false);
      setFeedback({
        type: 'success',
        message: `Registered ${res.data.doctor.name} (BMDC ${res.data.doctor.bmdc_reg_no}) into Khulna registry.`,
      });
      loadAdminData();
    } else {
      setFeedback({
        type: 'critical',
        message: res.error || 'Doctor registration failed.',
      });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="verified" size="xs" className="mb-2">
            UC-14 • Role-Restricted Admin Governance
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Admin BMDC Verification & Registry Panel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Audit BMDC physician credentials, register verified specialists, and monitor Khulna clinical seed tables.
          </p>
        </div>

        <Button
          variant="teal"
          icon={<UserPlus className="w-4 h-4" />}
          onClick={() => setAddModalOpen(true)}
        >
          Register BMDC Doctor
        </Button>
      </div>

      {feedback && (
        <Alert
          variant={feedback.type}
          title="Governance Update"
          dismissible
          onDismiss={() => setFeedback(null)}
        >
          {feedback.message}
        </Alert>
      )}

      {/* Registry KPI Cards (Matches Wireframe 13) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card statusAccent="primary">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Verified Doctors</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-1">
                {registry?.totalDoctors ?? doctors.length}
              </div>
            </div>
            <Stethoscope className="w-7 h-7 text-sky-600" />
          </div>
        </Card>

        <Card statusAccent="teal">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Khulna Hospitals</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-1">
                {registry?.totalHospitals ?? 8}
              </div>
            </div>
            <Building2 className="w-7 h-7 text-teal-600" />
          </div>
        </Card>

        <Card statusAccent="emergency">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">24/7 Ambulances</span>
              <div className="text-3xl font-extrabold text-slate-900 mt-1">
                {registry?.totalAmbulances ?? 6}
              </div>
            </div>
            <Ambulance className="w-7 h-7 text-red-600" />
          </div>
        </Card>

        <Card statusAccent="success">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Safety Rules</span>
              <div className="text-xl font-extrabold text-emerald-700 mt-1">Active (&lt;50ms)</div>
            </div>
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
          </div>
        </Card>
      </div>

      {/* BMDC Verification Queue Table */}
      <Card
        title="BMDC Verification Queue (UC-14)"
        subtitle="Audit physician registration status via PATCH /api/doctors/:id/verify"
      >
        {loading ? (
          <p className="text-xs text-slate-500 py-6 text-center">Loading Khulna registry...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Doctor Name</th>
                  <th className="py-2.5 px-3">BMDC Reg</th>
                  <th className="py-2.5 px-3">Specialty</th>
                  <th className="py-2.5 px-3">Area</th>
                  <th className="py-2.5 px-3">Fee</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Governance Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-3 font-bold text-slate-900">{doc.name}</td>
                    <td className="py-3 px-3 font-mono text-sky-700 font-semibold">
                      {doc.bmdc_reg_no}
                    </td>
                    <td className="py-3 px-3 text-slate-700">{doc.specialty}</td>
                    <td className="py-3 px-3 text-slate-600">{doc.area}</td>
                    <td className="py-3 px-3 font-bold">৳{doc.consultation_fee}</td>
                    <td className="py-3 px-3">
                      <Badge variant={doc.verified ? 'verified' : 'warning'} size="xs">
                        {doc.verified ? 'Verified' : 'Pending Audit'}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Button
                        variant={doc.verified ? 'outline' : 'teal'}
                        size="sm"
                        onClick={() => handleToggleVerify(doc)}
                      >
                        {doc.verified ? 'Revoke Audit' : 'Verify BMDC'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Register New Doctor Modal */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Register Verified Khulna Physician"
        subtitle="Admin POST /api/doctors (UC-14)"
        size="lg"
      >
        <form onSubmit={handleCreateDoctor} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Doctor Full Name"
              placeholder="Dr. Kamrul Hasan"
              value={newDoc.name}
              onChange={(e) => setNewDoc({ ...newDoc, name: e.target.value })}
              error={docErrors.name}
              required
            />
            <Input
              label="BMDC Reg No."
              placeholder="A-71005"
              value={newDoc.bmdc_reg_no}
              onChange={(e) => setNewDoc({ ...newDoc, bmdc_reg_no: e.target.value })}
              error={docErrors.bmdc_reg_no}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Degrees"
              placeholder="MBBS, MD (Nephrology)"
              value={newDoc.degrees}
              onChange={(e) => setNewDoc({ ...newDoc, degrees: e.target.value })}
              error={docErrors.degrees}
              required
            />
            <Select
              label="Specialty"
              options={[
                'Cardiology',
                'Neurology',
                'Gastroenterology',
                'Pediatrics',
                'Dermatology',
                'Orthopedics',
                'Gynecology & Obstetrics',
                'ENT (Otolaryngology)',
                'Pulmonology',
                'General Medicine',
                'Nephrology',
                'Psychiatry',
              ]}
              value={newDoc.specialty}
              onChange={(e) => setNewDoc({ ...newDoc, specialty: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Input
              label="Hospital"
              value={newDoc.hospital}
              onChange={(e) => setNewDoc({ ...newDoc, hospital: e.target.value })}
              required
            />
            <Select
              label="Khulna Area"
              options={KHULNA_AREAS}
              value={newDoc.area}
              onChange={(e) => setNewDoc({ ...newDoc, area: e.target.value })}
            />
            <Input
              label="Consultation Fee (BDT)"
              type="number"
              value={newDoc.consultation_fee}
              onChange={(e) => setNewDoc({ ...newDoc, consultation_fee: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Chamber Address"
              placeholder="City Diagnostic, Boyra, Khulna"
              value={newDoc.chamber_address}
              onChange={(e) => setNewDoc({ ...newDoc, chamber_address: e.target.value })}
              error={docErrors.chamber_address}
              required
            />
            <Input
              label="Phone Number"
              value={newDoc.phone}
              onChange={(e) => setNewDoc({ ...newDoc, phone: e.target.value })}
              error={docErrors.phone}
              required
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={() => setAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="teal" loading={submitting}>
              Save to BMDC Registry
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
