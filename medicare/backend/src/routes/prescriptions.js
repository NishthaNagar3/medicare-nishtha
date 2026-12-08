import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.post('/prescriptions', authenticate, authorize('DOCTOR'), asyncHandler(async (req, res) => {
  const { appointment_id, notes, items } = req.body;
  if (!appointment_id) throw new AppError('appointment_id is required', 400);
  if (!Array.isArray(items) || !items.length) throw new AppError('At least one medicine item is required', 400);

  const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
  if (!d.rows.length) throw new AppError('Doctor profile not found', 404);
  const doctorId = d.rows[0].id;

  const aRes = await pool.query('SELECT * FROM appointments WHERE id=$1', [appointment_id]);
  if (!aRes.rows.length) throw new AppError('Appointment not found', 404);
  const appt = aRes.rows[0];
  if (appt.doctor_id !== doctorId) throw new AppError('Forbidden: you do not own this appointment', 403);
  if (appt.status === 'CANCELLED' || appt.status === 'NO_SHOW') {
    throw new AppError(`Cannot create prescription for a ${appt.status} appointment`, 400);
  }

  const existing = await pool.query('SELECT id FROM prescriptions WHERE appointment_id=$1', [appointment_id]);
  if (existing.rows.length) throw new AppError('Prescription already exists for this appointment', 409);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const rxRes = await client.query(
      'INSERT INTO prescriptions(appointment_id,doctor_id,patient_id,notes) VALUES($1,$2,$3,$4) RETURNING *',
      [appointment_id, doctorId, appt.patient_id, notes || '']
    );
    const rx = rxRes.rows[0];
    for (const it of items) {
      if (!it.medicine_id || !it.dose || !it.frequency || !it.duration || !it.quantity || Number(it.quantity) <= 0) {
        throw new AppError('Each prescription item requires medicine_id, dose, frequency, duration, and positive quantity', 400);
      }
      await client.query(
        'INSERT INTO prescription_items(prescription_id,medicine_id,dose,frequency,duration,quantity) VALUES($1,$2,$3,$4,$5,$6)',
        [rx.id, it.medicine_id, it.dose, it.frequency, it.duration, Number(it.quantity)]
      );
    }
    await client.query("UPDATE appointments SET status='COMPLETED' WHERE id=$1 AND status='CONFIRMED'", [appointment_id]);
    await client.query('COMMIT');
    res.status(201).json(rx);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

async function fetchPrescriptionWithItems(id) {
  const { rows } = await pool.query(
    `SELECT pr.*, du.name AS doctor_name, d.specialization, d.qualifications, pu.name AS patient_name, p.age, p.gender, p.blood_group, a.appointment_date::text AS appointment_date, a.slot_time
     FROM prescriptions pr
     JOIN doctors d ON pr.doctor_id = d.id
     JOIN users du ON d.user_id = du.id
     JOIN patients p ON pr.patient_id = p.id
     JOIN users pu ON p.user_id = pu.id
     JOIN appointments a ON pr.appointment_id = a.id
     WHERE pr.id=$1`,
    [id]
  );
  if (!rows.length) return null;
  const itemsRes = await pool.query(
    'SELECT pi.*, m.name AS medicine_name, m.price, m.stock, m.expiry_date::text AS expiry_date, m.is_active FROM prescription_items pi JOIN medicines m ON pi.medicine_id=m.id WHERE pi.prescription_id=$1',
    [id]
  );
  return { ...rows[0], items: itemsRes.rows };
}

router.get('/prescriptions', authenticate, authorize('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { search = '', page = 1 } = req.query;
  const params = [];
  const where = [];

  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    params.push(p.rows[0]?.id || -1);
    where.push(`pr.patient_id = $${params.length}`);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    params.push(d.rows[0]?.id || -1);
    where.push(`pr.doctor_id = $${params.length}`);
  }

  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(du.name ILIKE $${params.length} OR pu.name ILIKE $${params.length} OR pr.notes ILIKE $${params.length})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;

  const baseFrom = `
    FROM prescriptions pr
    JOIN doctors d ON pr.doctor_id = d.id
    JOIN users du ON d.user_id = du.id
    JOIN patients p ON pr.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    JOIN appointments a ON pr.appointment_id = a.id
  `;

  const countRes = await pool.query(`SELECT COUNT(*)::int AS total ${baseFrom} ${whereSql}`, params);
  const total = countRes.rows[0].total;
  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT pr.*, du.name AS doctor_name, d.specialization, pu.name AS patient_name, a.appointment_date::text AS appointment_date
     ${baseFrom} ${whereSql}
     ORDER BY pr.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  for (const r of rows) {
    const itemsRes = await pool.query(
      'SELECT pi.*, m.name AS medicine_name, m.price, m.stock, m.is_active FROM prescription_items pi JOIN medicines m ON pi.medicine_id=m.id WHERE pi.prescription_id=$1',
      [r.id]
    );
    r.items = itemsRes.rows;
  }

  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.get('/prescriptions/:id', authenticate, authorize('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const rx = await fetchPrescriptionWithItems(req.params.id);
  if (!rx) throw new AppError('Prescription not found', 404);
  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (p.rows[0]?.id !== rx.patient_id) throw new AppError('Forbidden', 403);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    if (d.rows[0]?.id !== rx.doctor_id) throw new AppError('Forbidden', 403);
  }
  res.json(rx);
}));

router.get('/prescriptions/:id/print', authenticate, authorize('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const rx = await fetchPrescriptionWithItems(req.params.id);
  if (!rx) throw new AppError('Prescription not found', 404);
  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (p.rows[0]?.id !== rx.patient_id) throw new AppError('Forbidden', 403);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    if (d.rows[0]?.id !== rx.doctor_id) throw new AppError('Forbidden', 403);
  }

  const rowsHtml = rx.items.map((it) => `<tr><td>${it.medicine_name}</td><td>${it.dose}</td><td>${it.frequency}</td><td>${it.duration}</td><td>${it.quantity}</td></tr>`).join('');
  res.setHeader('Content-Type', 'text/html');
  res.send(`<!DOCTYPE html><html><head><title>MediCare Prescription #${rx.id}</title><style>body{font-family:Inter,Arial,sans-serif;padding:32px;color:#0F2A3D}h1{color:#0F766E}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#F0FDFA}</style></head><body><h1>MediCare Prescription #${rx.id}</h1><p><strong>Doctor:</strong> ${rx.doctor_name} (${rx.specialization}) - ${rx.qualifications}</p><p><strong>Patient:</strong> ${rx.patient_name} (${rx.age || '-'}y, ${rx.gender || '-'}, Blood: ${rx.blood_group || '-'})</p><p><strong>Date:</strong> ${rx.appointment_date} ${rx.slot_time}</p><p><strong>Notes:</strong> ${rx.notes || '-'}</p><table><thead><tr><th>Medicine</th><th>Dose</th><th>Frequency</th><th>Duration</th><th>Qty</th></tr></thead><tbody>${rowsHtml}</tbody></table><script>window.print && window.print();</script></body></html>`);
}));

export default router;
