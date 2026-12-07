import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { generateSlotTimes, getDayName, toLocalDateStr } from '../utils/slots.js';

const router = express.Router();

function validateSlotAgainstDoctor(doc, dateStr, slotTime) {
  const todayStr = toLocalDateStr(new Date());
  if (dateStr < todayStr) throw new AppError('Cannot book an appointment in the past', 400);
  if (dateStr === todayStr) {
    const now = new Date();
    const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    if (slotTime <= nowHHMM) throw new AppError('Selected slot time has already passed', 400);
  }
  if (getDayName(dateStr).toLowerCase() === String(doc.weekly_off || '').toLowerCase()) {
    throw new AppError(`Doctor is off on ${doc.weekly_off}`, 400);
  }
  const validSlots = generateSlotTimes(doc.timings);
  if (!validSlots.includes(slotTime)) {
    throw new AppError('Selected slot is outside doctor timings', 400);
  }
}

router.post('/appointments', authenticate, authorize('PATIENT'), asyncHandler(async (req, res) => {
  const { doctor_id, appointment_date, slot_time, reason } = req.body;
  if (!doctor_id || !appointment_date || !slot_time) throw new AppError('doctor_id, appointment_date, and slot_time are required', 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)) throw new AppError('Invalid date format', 400);

  const pRes = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
  if (!pRes.rows.length) throw new AppError('Patient profile not found', 404);
  const patientId = pRes.rows[0].id;

  const dRes = await pool.query('SELECT d.*, u.is_active FROM doctors d JOIN users u ON d.user_id=u.id WHERE d.id=$1', [doctor_id]);
  if (!dRes.rows.length) throw new AppError('Doctor not found', 404);
  const doc = dRes.rows[0];
  if (!doc.is_active || !doc.is_available) throw new AppError('Doctor is currently unavailable or deactivated', 400);

  validateSlotAgainstDoctor(doc, appointment_date, slot_time);

  const overlap = await pool.query(
    "SELECT id FROM appointments WHERE patient_id=$1 AND appointment_date=$2 AND slot_time=$3 AND status <> 'CANCELLED'",
    [patientId, appointment_date, slot_time]
  );
  if (overlap.rows.length) throw new AppError('You already have an appointment at this date and time', 409);

  try {
    const { rows } = await pool.query(
      "INSERT INTO appointments(patient_id,doctor_id,appointment_date,slot_time,reason,status) VALUES($1,$2,$3,$4,$5,'CONFIRMED') RETURNING *",
      [patientId, doctor_id, appointment_date, slot_time, reason || '']
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') throw new AppError('Slot already booked', 409);
    throw err;
  }
}));

router.get('/appointments', authenticate, asyncHandler(async (req, res) => {
  const { status, search = '', page = 1 } = req.query;
  const params = [];
  const where = [];

  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    params.push(p.rows[0]?.id || -1);
    where.push(`a.patient_id = $${params.length}`);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    params.push(d.rows[0]?.id || -1);
    where.push(`a.doctor_id = $${params.length}`);
  } else if (req.user.role !== 'ADMIN') {
    throw new AppError('Forbidden', 403);
  }

  if (status) {
    params.push(status);
    where.push(`a.status = $${params.length}`);
  }
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(du.name ILIKE $${params.length} OR pu.name ILIKE $${params.length} OR d.specialization ILIKE $${params.length} OR a.reason ILIKE $${params.length})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;

  const baseFrom = `
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    JOIN users du ON d.user_id = du.id
    JOIN patients p ON a.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    LEFT JOIN prescriptions pr ON pr.appointment_id = a.id
  `;

  const countRes = await pool.query(`SELECT COUNT(*)::int AS total ${baseFrom} ${whereSql}`, params);
  const total = countRes.rows[0].total;

  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT a.*, a.appointment_date::text AS appointment_date, du.name AS doctor_name, d.specialization, d.consultation_fee, pu.name AS patient_name, pu.phone AS patient_phone, pr.id AS prescription_id
     ${baseFrom} ${whereSql}
     ORDER BY a.appointment_date DESC, a.slot_time DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.put('/appointments/:id/cancel', authenticate, asyncHandler(async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM appointments WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Appointment not found', 404);
  const appt = rows[0];

  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (p.rows[0]?.id !== appt.patient_id) throw new AppError('Forbidden', 403);
  } else if (req.user.role !== 'ADMIN') {
    throw new AppError('Forbidden', 403);
  }

  if (appt.status === 'COMPLETED') throw new AppError('Cannot cancel a completed appointment', 400);
  const upd = await pool.query("UPDATE appointments SET status='CANCELLED' WHERE id=$1 RETURNING *", [appt.id]);
  res.json(upd.rows[0]);
}));

router.put('/appointments/:id/reschedule', authenticate, asyncHandler(async (req, res) => {
  const { appointment_date, slot_time } = req.body;
  if (!appointment_date || !slot_time) throw new AppError('appointment_date and slot_time are required', 400);

  const { rows } = await pool.query('SELECT * FROM appointments WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Appointment not found', 404);
  const appt = rows[0];
  if (appt.status === 'COMPLETED' || appt.status === 'CANCELLED') {
    throw new AppError(`Cannot reschedule a ${appt.status.toLowerCase()} appointment`, 400);
  }

  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (p.rows[0]?.id !== appt.patient_id) throw new AppError('Forbidden', 403);
  } else if (req.user.role !== 'ADMIN') {
    throw new AppError('Forbidden', 403);
  }

  const dRes = await pool.query('SELECT d.*, u.is_active FROM doctors d JOIN users u ON d.user_id=u.id WHERE d.id=$1', [appt.doctor_id]);
  const doc = dRes.rows[0];
  if (!doc.is_active || !doc.is_available) throw new AppError('Doctor is unavailable', 400);

  validateSlotAgainstDoctor(doc, appointment_date, slot_time);

  const overlap = await pool.query(
    "SELECT id FROM appointments WHERE patient_id=$1 AND appointment_date=$2 AND slot_time=$3 AND status <> 'CANCELLED' AND id <> $4",
    [appt.patient_id, appointment_date, slot_time, appt.id]
  );
  if (overlap.rows.length) throw new AppError('You already have another appointment at this time', 409);

  try {
    const upd = await pool.query(
      "UPDATE appointments SET appointment_date=$1, slot_time=$2, status='CONFIRMED' WHERE id=$3 RETURNING *",
      [appointment_date, slot_time, appt.id]
    );
    res.json(upd.rows[0]);
  } catch (err) {
    if (err.code === '23505') throw new AppError('Slot already booked', 409);
    throw err;
  }
}));

router.put('/appointments/:id/status', authenticate, authorize('DOCTOR', 'ADMIN'), asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['COMPLETED', 'NO_SHOW'].includes(status)) throw new AppError('Status must be COMPLETED or NO_SHOW', 400);
  const { rows } = await pool.query('SELECT * FROM appointments WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Appointment not found', 404);
  const appt = rows[0];

  if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    if (d.rows[0]?.id !== appt.doctor_id) throw new AppError('Forbidden: not your appointment', 403);
  }
  const upd = await pool.query('UPDATE appointments SET status=$1 WHERE id=$2 RETURNING *', [status, appt.id]);
  res.json(upd.rows[0]);
}));

router.get('/doctor/queue', authenticate, authorize('DOCTOR'), asyncHandler(async (req, res) => {
  const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
  if (!d.rows.length) throw new AppError('Doctor profile not found', 404);
  const todayStr = toLocalDateStr(new Date());
  const { rows } = await pool.query(
    `SELECT a.*, a.appointment_date::text AS appointment_date, pu.name AS patient_name, pu.phone AS patient_phone, p.age, p.gender, p.blood_group, p.allergies, pr.id AS prescription_id
     FROM appointments a
     JOIN patients p ON a.patient_id = p.id
     JOIN users pu ON p.user_id = pu.id
     LEFT JOIN prescriptions pr ON pr.appointment_id = a.id
     WHERE a.doctor_id=$1 AND a.appointment_date=$2 AND a.status <> 'CANCELLED'
     ORDER BY a.slot_time ASC`,
    [d.rows[0].id, todayStr]
  );
  res.json(rows);
}));

export default router;
