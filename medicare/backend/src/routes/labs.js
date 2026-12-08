import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/lab-tests', asyncHandler(async (req, res) => {
  const { search = '', page = 1 } = req.query;
  const params = [];
  let where = '';
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where = `WHERE name ILIKE $1 OR description ILIKE $1`;
  }
  const limit = Number(req.query.limit) === 100 ? 100 : 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;
  const cRes = await pool.query(`SELECT COUNT(*)::int AS total FROM lab_tests ${where}`, params);
  const total = cRes.rows[0].total;
  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT * FROM lab_tests ${where} ORDER BY name ASC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.post('/lab-bookings', authenticate, authorize('PATIENT', 'DOCTOR'), asyncHandler(async (req, res) => {
  const { lab_test_id, booking_date, patient_id } = req.body;
  if (!lab_test_id || !booking_date) throw new AppError('lab_test_id and booking_date are required', 400);

  let targetPatientId = patient_id;
  let orderedByDoctorId = null;
  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (!p.rows.length) throw new AppError('Patient profile not found', 404);
    targetPatientId = p.rows[0].id;
  } else {
    if (!targetPatientId) throw new AppError('patient_id is required when doctor orders a lab test', 400);
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    orderedByDoctorId = d.rows[0]?.id || null;
  }

  const lt = await pool.query('SELECT id FROM lab_tests WHERE id=$1', [lab_test_id]);
  if (!lt.rows.length) throw new AppError('Lab test not found', 404);

  const { rows } = await pool.query(
    "INSERT INTO lab_bookings(patient_id,lab_test_id,booking_date,status,ordered_by_doctor_id) VALUES($1,$2,$3,'BOOKED',$4) RETURNING *, booking_date::text AS booking_date",
    [targetPatientId, lab_test_id, booking_date, orderedByDoctorId]
  );
  res.status(201).json(rows[0]);
}));

router.get('/lab-bookings', authenticate, authorize('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { search = '', page = 1 } = req.query;
  const params = [];
  const where = [];

  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    params.push(p.rows[0]?.id || -1);
    where.push(`lb.patient_id = $${params.length}`);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    params.push(d.rows[0]?.id || -1);
    where.push(`lb.ordered_by_doctor_id = $${params.length}`);
  }

  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where.push(`(lt.name ILIKE $${params.length} OR pu.name ILIKE $${params.length})`);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;
  const baseFrom = `
    FROM lab_bookings lb
    JOIN lab_tests lt ON lb.lab_test_id = lt.id
    JOIN patients p ON lb.patient_id = p.id
    JOIN users pu ON p.user_id = pu.id
    LEFT JOIN doctors d ON lb.ordered_by_doctor_id = d.id
    LEFT JOIN users du ON d.user_id = du.id
  `;

  const cRes = await pool.query(`SELECT COUNT(*)::int AS total ${baseFrom} ${whereSql}`, params);
  const total = cRes.rows[0].total;
  params.push(limit, offset);

  const { rows } = await pool.query(
    `SELECT lb.*, lb.booking_date::text AS booking_date, lt.name AS test_name, lt.price, lt.turnaround_hours, pu.name AS patient_name, du.name AS ordered_by_doctor_name
     ${baseFrom} ${whereSql}
     ORDER BY lb.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.put('/lab-bookings/:id/status', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { status, report_url } = req.body;
  if (!['BOOKED', 'SAMPLE_COLLECTED', 'REPORT_READY'].includes(status)) {
    throw new AppError('Invalid lab booking status', 400);
  }
  const url = status === 'REPORT_READY' ? (report_url || `/api/lab-bookings/${req.params.id}/report`) : (report_url || null);
  const { rows } = await pool.query(
    'UPDATE lab_bookings SET status=$1, report_url=COALESCE($2, report_url) WHERE id=$3 RETURNING *, booking_date::text AS booking_date',
    [status, url, req.params.id]
  );
  if (!rows.length) throw new AppError('Lab booking not found', 404);
  res.json(rows[0]);
}));

router.get('/lab-bookings/:id/report', authenticate, authorize('PATIENT', 'DOCTOR', 'PHARMACIST', 'ADMIN'), asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    'SELECT lb.id, lb.patient_id, lb.ordered_by_doctor_id, lb.booking_date::text AS dt, lt.name AS test_name, pu.name AS patient_name FROM lab_bookings lb JOIN lab_tests lt ON lb.lab_test_id=lt.id JOIN patients p ON lb.patient_id=p.id JOIN users pu ON p.user_id=pu.id WHERE lb.id=$1',
    [req.params.id]
  );
  if (!rows.length) throw new AppError('Lab booking not found', 404);
  const info = rows[0];
  if (req.user.role === 'PATIENT') {
    const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
    if (p.rows[0]?.id !== info.patient_id) throw new AppError('Forbidden', 403);
  } else if (req.user.role === 'DOCTOR') {
    const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
    if (d.rows[0]?.id !== info.ordered_by_doctor_id) throw new AppError('Forbidden', 403);
  }
  const text = `MediCare Lab Report #${info.id} - ${info.test_name} for ${info.patient_name} (${info.dt}) - Result: Normal`;
  const pdf = `%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>endobj\n4 0 obj<< /Length ${text.length + 44} >>stream\nBT /F1 14 Tf 50 720 Td (${text.replace(/[()]/g, '')}) Tj ET\nendstream\nendobj\n5 0 obj<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>endobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000241 00000 n \n0000000400 00000 n \ntrailer<< /Size 6 /Root 1 0 R >>\nstartxref\n470\n%%EOF`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="lab-report-${info.id}.pdf"`);
  res.send(Buffer.from(pdf));
}));

export default router;
