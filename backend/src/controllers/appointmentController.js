const AppointmentModel = require('../models/appointmentModel');
const DoctorModel = require('../models/doctorModel');
const HealthActivityModel = require('../models/healthActivityModel');
const { validateAppointmentInput } = require('../utils/validators');
const config = require('../config/env');

/**
 * Book a chamber appointment serial for an authenticated patient
 * @route POST /api/appointments
 */
async function bookAppointment(req, res, next) {
  try {
    const { isValid, errors } = validateAppointmentInput(req.body);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Appointment validation failed',
        errors,
        disclaimer: config.medicalDisclaimer
      });
    }

    const { doctor_id, appointment_date, patient_name, patient_phone, patient_age, symptom_summary, symptoms } =
      req.body;

    const doctor = await DoctorModel.findDoctorById(doctor_id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: `Doctor with ID '${doctor_id}' not found in verified Khulna registry.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    const appointment = await AppointmentModel.createAppointment({
      user_id: req.user.id,
      doctor,
      appointment_date: appointment_date.trim(),
      patient_name,
      patient_phone,
      patient_age,
      symptom_summary: symptom_summary || symptoms || ''
    });

    // Log into user's chronological health activity stream (UC-06 / FR-41)
    await HealthActivityModel.createActivity({
      user_id: req.user.id,
      type: 'appointment',
      title: `Booked Serial #${appointment.serial_number} with ${doctor.name}`,
      summary: `${doctor.specialty} chamber at ${appointment.hospital_or_chamber} on ${appointment.appointment_date} (Est. ${appointment.estimated_time}).`,
      tag: doctor.specialty,
      severity: 'Normal'
    }).catch(() => {});

    return res.status(201).json({
      success: true,
      message: `Chamber Serial #${appointment.serial_number} confirmed for ${appointment.appointment_date}.`,
      appointment,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get authenticated patient's active & historical chamber bookings
 * @route GET /api/appointments/my
 */
async function getMyAppointments(req, res, next) {
  try {
    const { status } = req.query;
    const appointments = await AppointmentModel.getAppointmentsByUser(req.user.id, { status });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get doctor chamber serial queue (Doctor & Admin authorized - UC-12)
 * @route GET /api/appointments/doctor/:doctorId
 */
async function getDoctorQueue(req, res, next) {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    const doctor = await DoctorModel.findDoctorById(doctorId);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: `Doctor '${doctorId}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    const queue = await AppointmentModel.getAppointmentsByDoctor(doctorId, { date });
    return res.status(200).json({
      success: true,
      doctor: {
        id: doctor.id,
        name: doctor.name,
        specialty: doctor.specialty,
        visiting_hours: doctor.visiting_hours
      },
      count: queue.length,
      appointments: queue,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Get single appointment details (owner or admin)
 * @route GET /api/appointments/:id
 */
async function getAppointmentById(req, res, next) {
  try {
    const appointment = await AppointmentModel.findAppointmentById(req.params.id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: `Appointment '${req.params.id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    if (appointment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only view your own appointments.',
        disclaimer: config.medicalDisclaimer
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Cancel a pending chamber serial reservation (owner or admin)
 * @route DELETE /api/appointments/:id  |  PATCH /api/appointments/:id/cancel
 */
async function cancelAppointment(req, res, next) {
  try {
    const existing = await AppointmentModel.findAppointmentById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: `Appointment '${req.params.id}' not found.`,
        disclaimer: config.medicalDisclaimer
      });
    }

    if (existing.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only cancel your own appointments.',
        disclaimer: config.medicalDisclaimer
      });
    }

    if (existing.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Appointment is already cancelled.',
        appointment: existing,
        disclaimer: config.medicalDisclaimer
      });
    }

    const cancelled = await AppointmentModel.cancelAppointment(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment: cancelled,
      disclaimer: config.medicalDisclaimer
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  bookAppointment,
  getMyAppointments,
  getDoctorQueue,
  getAppointmentById,
  cancelAppointment
};
