const crypto = require('crypto');
const { pool, query, warnDbFallback, isTestFallbackActive } = require('../config/db');

// In-memory appointment store fallback for offline/testing development
const memoryAppointments = new Map();

/**
 * Compute estimated reporting time based on visiting hours string (e.g., "5:00 PM - 9:00 PM")
 * and sequential serial number (15 minutes per patient slot).
 */
function calculateEstimatedTime(visitingHours = '5:00 PM - 9:00 PM', serialNumber = 1) {
  const match = String(visitingHours).match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  let baseHour = 17;
  let baseMin = 0;

  if (match) {
    let hour = parseInt(match[1], 10);
    const minute = parseInt(match[2], 10);
    const meridiem = match[3].toUpperCase();
    if (meridiem === 'PM' && hour !== 12) hour += 12;
    if (meridiem === 'AM' && hour === 12) hour = 0;
    baseHour = hour;
    baseMin = minute;
  }

  const totalMinutes = baseHour * 60 + baseMin + Math.max(0, serialNumber - 1) * 15;
  const estHour24 = Math.floor(totalMinutes / 60) % 24;
  const estMin = totalMinutes % 60;
  const meridiemOut = estHour24 >= 12 ? 'PM' : 'AM';
  const estHour12 = estHour24 % 12 === 0 ? 12 : estHour24 % 12;

  return `${estHour12}:${String(estMin).padStart(2, '0')} ${meridiemOut}`;
}

/**
 * Appointment Model & Repository
 * Handles chamber serial reservations, atomic serial numbering, and queue queries
 */
class AppointmentModel {
  /**
   * Create a chamber serial booking
   */
  static async createAppointment({
    user_id,
    doctor,
    appointment_date,
    patient_name,
    patient_phone,
    patient_age,
    symptom_summary = ''
  }) {
    const id = `apt-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date();

    if (pool && !isTestFallbackActive()) {
      const client = await pool.connect().catch(() => null);
      if (client) {
        try {
          await client.query('BEGIN');
          const countRes = await client.query(
            `SELECT COALESCE(MAX(serial_number), 0)::int AS max_serial
             FROM appointments
             WHERE doctor_id = $1 AND appointment_date = $2;`,
            [doctor.id, appointment_date]
          );
          const serial_number = countRes.rows[0].max_serial + 1;
          const estimated_time = calculateEstimatedTime(doctor.visiting_hours, serial_number);

          const insertSql = `
            INSERT INTO appointments (
              id, user_id, doctor_id, doctor_name, specialty, hospital_or_chamber,
              appointment_date, serial_number, estimated_time, patient_name,
              patient_phone, patient_age, symptom_summary, status, created_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'Confirmed', $14)
            RETURNING *;
          `;
          const values = [
            id,
            user_id,
            doctor.id,
            doctor.name,
            doctor.specialty,
            doctor.chamber_address || doctor.hospital,
            appointment_date,
            serial_number,
            estimated_time,
            patient_name.trim(),
            patient_phone.trim(),
            Number(patient_age),
            symptom_summary ? symptom_summary.trim() : null,
            now
          ];
          const res = await client.query(insertSql, values);
          await client.query('COMMIT');
          client.release();
          return res.rows[0];
        } catch (err) {
          await client.query('ROLLBACK').catch(() => {});
          client.release();
          if (err.code === '23503') {
            const fkError = new Error('Referenced user or doctor does not exist in database.');
            fkError.statusCode = 400;
            throw fkError;
          }
          warnDbFallback('AppointmentModel', `DB transaction failed (${err.message})`);
        }
      }
    }

    // In-memory atomic serial calculation fallback
    let maxSerial = 0;
    for (const apt of memoryAppointments.values()) {
      if (apt.doctor_id === doctor.id && apt.appointment_date === appointment_date) {
        if (apt.serial_number > maxSerial) maxSerial = apt.serial_number;
      }
    }

    const serial_number = maxSerial + 1;
    const estimated_time = calculateEstimatedTime(doctor.visiting_hours, serial_number);

    const record = {
      id,
      user_id,
      doctor_id: doctor.id,
      doctor_name: doctor.name,
      specialty: doctor.specialty,
      hospital_or_chamber: doctor.chamber_address || doctor.hospital,
      appointment_date,
      serial_number,
      estimated_time,
      patient_name: patient_name.trim(),
      patient_phone: patient_phone.trim(),
      patient_age: Number(patient_age),
      symptom_summary: symptom_summary ? symptom_summary.trim() : null,
      status: 'Confirmed',
      created_at: now
    };

    memoryAppointments.set(id, record);
    return record;
  }

  /**
   * Find appointment by ID
   */
  static async findAppointmentById(id) {
    if (!id) return null;

    if (pool && !isTestFallbackActive()) {
      try {
        const res = await query(`SELECT * FROM appointments WHERE id = $1 LIMIT 1;`, [id]);
        return res.rows[0] || null;
      } catch (err) {
        warnDbFallback('AppointmentModel', `DB query failed (${err.message})`);
      }
    }

    return memoryAppointments.get(id) || null;
  }

  /**
   * Get appointments booked by a specific patient
   */
  static async getAppointmentsByUser(userId, { status } = {}) {
    if (pool && !isTestFallbackActive()) {
      try {
        const params = [userId];
        let sql = `SELECT * FROM appointments WHERE user_id = $1`;
        if (status) {
          sql += ` AND LOWER(status) = $2`;
          params.push(status.toLowerCase().trim());
        }
        sql += ` ORDER BY created_at DESC;`;
        const res = await query(sql, params);
        return res.rows;
      } catch (err) {
        warnDbFallback('AppointmentModel', `DB query failed (${err.message})`);
      }
    }

    let list = Array.from(memoryAppointments.values()).filter((a) => a.user_id === userId);
    if (status) {
      const s = status.toLowerCase().trim();
      list = list.filter((a) => a.status.toLowerCase() === s);
    }
    return list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  /**
   * Get chamber serial queue for a specific doctor and optional date (UC-12)
   */
  static async getAppointmentsByDoctor(doctorId, { date } = {}) {
    if (pool && !isTestFallbackActive()) {
      try {
        const params = [doctorId];
        let sql = `SELECT * FROM appointments WHERE doctor_id = $1`;
        if (date) {
          sql += ` AND appointment_date = $2`;
          params.push(date.trim());
        }
        sql += ` ORDER BY appointment_date ASC, serial_number ASC;`;
        const res = await query(sql, params);
        return res.rows;
      } catch (err) {
        warnDbFallback('AppointmentModel', `DB doctor queue failed (${err.message})`);
      }
    }

    let list = Array.from(memoryAppointments.values()).filter((a) => a.doctor_id === doctorId);
    if (date) {
      list = list.filter((a) => a.appointment_date === date.trim());
    }
    return list.sort((a, b) => a.serial_number - b.serial_number);
  }

  /**
   * Cancel an appointment reservation
   */
  static async cancelAppointment(id) {
    if (pool && !isTestFallbackActive()) {
      try {
        const res = await query(
          `UPDATE appointments SET status = 'Cancelled' WHERE id = $1 RETURNING *;`,
          [id]
        );
        return res.rows[0] || null;
      } catch (err) {
        warnDbFallback('AppointmentModel', `DB cancel failed (${err.message})`);
      }
    }

    const existing = memoryAppointments.get(id);
    if (!existing) return null;
    const updated = { ...existing, status: 'Cancelled' };
    memoryAppointments.set(id, updated);
    return updated;
  }

  static clearMemoryStore() {
    memoryAppointments.clear();
  }
}

module.exports = AppointmentModel;
module.exports.calculateEstimatedTime = calculateEstimatedTime;
