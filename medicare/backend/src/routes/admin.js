import express from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { toLocalDateStr } from '../utils/slots.js';

const router = express.Router();
router.use('/admin', authenticate, authorize('ADMIN'));

router.get('/admin/stats', asyncHandler(async (_req, res) => {
  const todayStr = toLocalDateStr(new Date());
  const [patRes, newPatWeekRes, docRes, deptCountRes, apptRes, todayRes, feeRevRes, ordRevRes, monthFeeRes, monthOrdRes, latestAppts, lowStock, recentUsers] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS c FROM patients'),
    pool.query("SELECT COUNT(*)::int AS c FROM users WHERE role='PATIENT' AND created_at >= NOW() - INTERVAL '7 days'"),
    pool.query('SELECT COUNT(*)::int AS c FROM doctors'),
    pool.query('SELECT COUNT(DISTINCT specialization)::int AS c FROM doctors'),
    pool.query('SELECT COUNT(*)::int AS c FROM appointments'),
    pool.query("SELECT COUNT(*)::int AS c FROM appointments WHERE appointment_date=$1 AND status <> 'CANCELLED'", [todayStr]),
    pool.query("SELECT COALESCE(SUM(d.consultation_fee),0)::numeric AS total FROM appointments a JOIN doctors d ON a.doctor_id=d.id WHERE a.status='COMPLETED'"),
    pool.query("SELECT COALESCE(SUM(total_amount),0)::numeric AS total FROM orders WHERE status='DELIVERED'"),
    pool.query("SELECT COALESCE(SUM(d.consultation_fee),0)::numeric AS total FROM appointments a JOIN doctors d ON a.doctor_id=d.id WHERE a.status='COMPLETED' AND DATE_TRUNC('month', a.appointment_date) = DATE_TRUNC('month', CURRENT_DATE)"),
    pool.query("SELECT COALESCE(SUM(total_amount),0)::numeric AS total FROM orders WHERE status='DELIVERED' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())"),
    pool.query(
      `SELECT a.id, a.appointment_date::text AS appointment_date, a.slot_time, a.status, du.name AS doctor_name, d.specialization, pu.name AS patient_name
       FROM appointments a JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id JOIN patients p ON a.patient_id=p.id JOIN users pu ON p.user_id=pu.id
       ORDER BY a.created_at DESC LIMIT 6`
    ),
    pool.query("SELECT id, name, category, stock, expiry_date::text AS expiry_date FROM medicines WHERE is_active=TRUE AND stock < 10 ORDER BY stock ASC LIMIT 8"),
    pool.query("SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 6")
  ]);

  const revenue = Number(feeRevRes.rows[0].total) + Number(ordRevRes.rows[0].total);
  const revenueMonth = Number(monthFeeRes.rows[0].total) + Number(monthOrdRes.rows[0].total);
  res.json({
    totalPatients: patRes.rows[0].c,
    newPatientsWeek: newPatWeekRes.rows[0].c,
    totalDoctors: docRes.rows[0].c,
    departmentsCount: deptCountRes.rows[0].c,
    totalAppointments: apptRes.rows[0].c,
    todaysAppointments: todayRes.rows[0].c,
    revenue,
    revenueMonth,
    latestAppointments: latestAppts.rows,
    lowStockMedicines: lowStock.rows,
    recentRegistrations: recentUsers.rows
  });
}));

router.get('/admin/appointments-7d', asyncHandler(async (_req, res) => {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(toLocalDateStr(d));
  }
  const { rows } = await pool.query(
    'SELECT appointment_date::text AS date, COUNT(*)::int AS count FROM appointments WHERE appointment_date >= $1::date AND appointment_date <= $2::date GROUP BY appointment_date',
    [days[0], days[days.length - 1]]
  );
  const map = new Map(rows.map((r) => [r.date, r.count]));
  res.json(days.map((dt) => {
    const [y, m, d] = dt.split('-').map(Number);
    const dayLabel = new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' });
    return { date: dt.slice(5), fullDate: dt, dayLabel, count: map.get(dt) || 0 };
  }));
}));

router.get('/admin/patients-by-department', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT d.specialization AS name, COUNT(DISTINCT a.patient_id)::int AS value FROM doctors d LEFT JOIN appointments a ON d.id=a.doctor_id GROUP BY d.specialization ORDER BY value DESC'
  );
  res.json(rows);
}));

router.get('/admin/doctors', asyncHandler(async (req, res) => {
  const { search = '', page = 1 } = req.query;
  const params = [];
  let where = '';
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where = 'WHERE u.name ILIKE $1 OR d.specialization ILIKE $1 OR u.email ILIKE $1';
  }
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;
  const cRes = await pool.query(`SELECT COUNT(*)::int AS total FROM doctors d JOIN users u ON d.user_id=u.id ${where}`, params);
  const total = cRes.rows[0].total;
  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT d.*, u.name, u.email, u.phone, u.is_active FROM doctors d JOIN users u ON d.user_id=u.id ${where} ORDER BY d.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.post('/admin/doctors', asyncHandler(async (req, res) => {
  const { name, email, password = 'doctor123', phone, specialization, qualifications, experience_years = 1, consultation_fee = 500, bio = '', timings, weekly_off = 'Sunday' } = req.body;
  if (!name || !email || !specialization || !qualifications) throw new AppError('name, email, specialization, and qualifications are required', 400);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hash = await bcrypt.hash(password, 10);
    const uRes = await client.query(
      "INSERT INTO users(role,name,email,password_hash,phone) VALUES('DOCTOR',$1,$2,$3,$4) RETURNING id,name,email,phone,is_active",
      [name.trim(), email.trim().toLowerCase(), hash, phone || '9800000000']
    );
    const dRes = await client.query(
      'INSERT INTO doctors(user_id,specialization,qualifications,experience_years,consultation_fee,bio,timings,weekly_off) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [uRes.rows[0].id, specialization, qualifications, Number(experience_years), Number(consultation_fee), bio, JSON.stringify(timings || { start: '09:00', end: '17:00', slot_minutes: 30 }), weekly_off]
    );
    await client.query('COMMIT');
    res.status(201).json({ ...dRes.rows[0], ...uRes.rows[0], id: dRes.rows[0].id });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new AppError('Email already exists', 409);
    throw err;
  } finally {
    client.release();
  }
}));

router.put('/admin/doctors/:id', asyncHandler(async (req, res) => {
  const { name, phone, specialization, qualifications, experience_years, consultation_fee, bio, timings, weekly_off, is_available, is_active } = req.body;
  const dRes = await pool.query('SELECT * FROM doctors WHERE id=$1', [req.params.id]);
  if (!dRes.rows.length) throw new AppError('Doctor not found', 404);
  const doc = dRes.rows[0];
  await pool.query(
    'UPDATE users SET name=COALESCE($1,name), phone=COALESCE($2,phone), is_active=COALESCE($3,is_active), updated_at=NOW() WHERE id=$4',
    [name ?? null, phone ?? null, is_active ?? null, doc.user_id]
  );
  const upd = await pool.query(
    `UPDATE doctors SET
      specialization=COALESCE($1,specialization),
      qualifications=COALESCE($2,qualifications),
      experience_years=COALESCE($3,experience_years),
      consultation_fee=COALESCE($4,consultation_fee),
      bio=COALESCE($5,bio),
      timings=COALESCE($6,timings),
      weekly_off=COALESCE($7,weekly_off),
      is_available=COALESCE($8,is_available)
     WHERE id=$9 RETURNING *`,
    [specialization ?? null, qualifications ?? null, experience_years ?? null, consultation_fee ?? null, bio ?? null, timings ? JSON.stringify(timings) : null, weekly_off ?? null, is_available ?? null, doc.id]
  );
  res.json(upd.rows[0]);
}));

router.get('/admin/pharmacists', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    "SELECT id, name, email, phone, is_active, created_at FROM users WHERE role='PHARMACIST' ORDER BY id DESC"
  );
  res.json({ data: rows });
}));

router.post('/admin/pharmacists', asyncHandler(async (req, res) => {
  const { name, email, password = 'pharma123', phone = '9800000000' } = req.body;
  if (!name || !email) throw new AppError('name and email are required', 400);
  if (String(password).length < 6) throw new AppError('Password must be at least 6 characters', 400);
  const hash = await bcrypt.hash(password, 10);
  try {
    const { rows } = await pool.query(
      "INSERT INTO users(role,name,email,password_hash,phone) VALUES('PHARMACIST',$1,$2,$3,$4) RETURNING id,role,name,email,phone,is_active,created_at",
      [name.trim(), email.trim().toLowerCase(), hash, phone]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') throw new AppError('Email already exists', 409);
    throw err;
  }
}));

router.get('/admin/patients', asyncHandler(async (req, res) => {
  const { search = '', page = 1 } = req.query;
  const params = [];
  let where = '';
  if (search.trim()) {
    params.push(`%${search.trim()}%`);
    where = 'WHERE u.name ILIKE $1 OR u.email ILIKE $1 OR u.phone ILIKE $1';
  }
  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const offset = (pageNum - 1) * limit;
  const cRes = await pool.query(`SELECT COUNT(*)::int AS total FROM patients p JOIN users u ON p.user_id=u.id ${where}`, params);
  const total = cRes.rows[0].total;
  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT p.*, u.name, u.email, u.phone, u.is_active, u.created_at,
     (SELECT COUNT(*)::int FROM appointments a WHERE a.patient_id=p.id) AS total_visits
     FROM patients p JOIN users u ON p.user_id=u.id ${where} ORDER BY p.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  res.json({ data: rows, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.put('/admin/patients/:id', asyncHandler(async (req, res) => {
  const { name, phone, age, gender, blood_group, address, allergies, is_active } = req.body;
  const pRes = await pool.query('SELECT * FROM patients WHERE id=$1', [req.params.id]);
  if (!pRes.rows.length) throw new AppError('Patient not found', 404);
  const pat = pRes.rows[0];
  await pool.query(
    'UPDATE users SET name=COALESCE($1,name), phone=COALESCE($2,phone), is_active=COALESCE($3,is_active), updated_at=NOW() WHERE id=$4',
    [name ?? null, phone ?? null, is_active ?? null, pat.user_id]
  );
  const upd = await pool.query(
    'UPDATE patients SET age=COALESCE($1,age), gender=COALESCE($2,gender), blood_group=COALESCE($3,blood_group), address=COALESCE($4,address), allergies=COALESCE($5,allergies) WHERE id=$6 RETURNING *',
    [age ?? null, gender ?? null, blood_group ?? null, address ?? null, allergies ?? null, pat.id]
  );
  res.json(upd.rows[0]);
}));

router.put('/admin/users/:id/toggle-active', asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    'UPDATE users SET is_active = NOT is_active, updated_at=NOW() WHERE id=$1 RETURNING id, name, email, role, is_active',
    [req.params.id]
  );
  if (!rows.length) throw new AppError('User not found', 404);
  res.json(rows[0]);
}));

router.get('/admin/export/appointments.csv', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT a.id, a.appointment_date::text AS date, a.slot_time, a.status, pu.name AS patient, du.name AS doctor, d.specialization, d.consultation_fee, a.reason
     FROM appointments a
     JOIN patients p ON a.patient_id=p.id JOIN users pu ON p.user_id=pu.id
     JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id
     ORDER BY a.appointment_date DESC, a.slot_time DESC`
  );
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = ['ID,Date,Slot,Status,Patient,Doctor,Specialization,Fee,Reason'];
  for (const r of rows) {
    lines.push([r.id, r.date, r.slot_time, r.status, r.patient, r.doctor, r.specialization, r.consultation_fee, r.reason].map(esc).join(','));
  }
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="appointments.csv"');
  res.send(lines.join('\n'));
}));

export default router;
