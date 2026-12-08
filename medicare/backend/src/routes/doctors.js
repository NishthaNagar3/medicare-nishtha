import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { computeSlotsForDate, toLocalDateStr } from '../utils/slots.js';

const router = express.Router();

const SYMPTOM_MAP = {
  fever: 'General Physician',
  cold: 'General Physician',
  cough: 'General Physician',
  flu: 'General Physician',
  diabetes: 'General Physician',
  chest: 'Cardiology',
  heart: 'Cardiology',
  bp: 'Cardiology',
  palpitation: 'Cardiology',
  skin: 'Dermatology',
  rash: 'Dermatology',
  acne: 'Dermatology',
  eczema: 'Dermatology',
  child: 'Pediatrics',
  baby: 'Pediatrics',
  kid: 'Pediatrics',
  vaccination: 'Pediatrics',
  knee: 'Orthopedics',
  joint: 'Orthopedics',
  bone: 'Orthopedics',
  back: 'Orthopedics',
  fracture: 'Orthopedics',
  headache: 'Neurology',
  migraine: 'Neurology',
  seizure: 'Neurology',
  nerve: 'Neurology'
};

async function findNextSlot(doctor, startOffset = 0, maxDays = 7) {
  const dates = [];
  for (let i = startOffset; i < startOffset + maxDays; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(toLocalDateStr(d));
  }
  const { rows: appts } = await pool.query(
    "SELECT appointment_date::text AS dt, slot_time FROM appointments WHERE doctor_id=$1 AND appointment_date = ANY($2::date[]) AND status <> 'CANCELLED'",
    [doctor.id, dates]
  );
  const map = new Map();
  for (const a of appts) {
    if (!map.has(a.dt)) map.set(a.dt, new Set());
    map.get(a.dt).add(a.slot_time);
  }
  for (const dt of dates) {
    const info = computeSlotsForDate(doctor.timings, doctor.weekly_off, dt, map.get(dt) || new Set());
    const first = info.slots.find((s) => s.available);
    if (first) return { date: dt, time: first.time };
  }
  return null;
}

router.get('/doctors/specializations', asyncHandler(async (_req, res) => {
  const { rows } = await pool.query(
    'SELECT DISTINCT d.specialization FROM doctors d JOIN users u ON d.user_id=u.id WHERE d.is_available=TRUE AND u.is_active=TRUE ORDER BY d.specialization ASC'
  );
  res.json(rows.map((r) => r.specialization));
}));

router.get('/doctors', asyncHandler(async (req, res) => {
  const { search = '', specialization, minFee, maxFee, minRating, minExperience, availability, sort = 'rating', page = 1 } = req.query;
  const params = [];
  const where = ['d.is_available = TRUE', 'u.is_active = TRUE'];

  if (search.trim()) {
    const q = search.trim().toLowerCase();
    const mappedSpecs = Object.entries(SYMPTOM_MAP)
      .filter(([k]) => q.includes(k))
      .map(([, v]) => v);
    params.push(`%${search.trim()}%`);
    const idx = params.length;
    if (mappedSpecs.length) {
      params.push(mappedSpecs);
      where.push(`(u.name ILIKE $${idx} OR d.specialization ILIKE $${idx} OR d.specialization = ANY($${params.length}))`);
    } else {
      where.push(`(u.name ILIKE $${idx} OR d.specialization ILIKE $${idx})`);
    }
  }
  if (specialization && specialization !== 'All') {
    params.push(specialization);
    where.push(`d.specialization = $${params.length}`);
  }
  if (minFee) {
    params.push(Number(minFee));
    where.push(`d.consultation_fee >= $${params.length}`);
  }
  if (maxFee) {
    params.push(Number(maxFee));
    where.push(`d.consultation_fee <= $${params.length}`);
  }
  if (minRating) {
    params.push(Number(minRating));
    where.push(`d.rating >= $${params.length}`);
  }
  if (minExperience) {
    params.push(Number(minExperience));
    where.push(`d.experience_years >= $${params.length}`);
  }

  const orderMap = {
    rating: 'd.rating DESC, d.experience_years DESC',
    fees: 'd.consultation_fee ASC, d.rating DESC',
    experience: 'd.experience_years DESC, d.rating DESC'
  };
  const orderBy = orderMap[sort] || orderMap.rating;

  const { rows } = await pool.query(
    `SELECT d.*, u.name, u.email, u.phone FROM doctors d JOIN users u ON d.user_id = u.id WHERE ${where.join(' AND ')} ORDER BY ${orderBy}`,
    params
  );

  const enriched = [];
  const todayStr = toLocalDateStr(new Date());
  const tmw = new Date(); tmw.setDate(tmw.getDate() + 1);
  const tmwStr = toLocalDateStr(tmw);

  for (const doc of rows) {
    const next_slot = await findNextSlot(doc, 0, 7);
    if (availability === 'today' && (!next_slot || next_slot.date !== todayStr)) continue;
    if (availability === 'tomorrow') {
      const tmwSlot = await findNextSlot(doc, 1, 1);
      if (!tmwSlot || tmwSlot.date !== tmwStr) continue;
    }
    enriched.push({ ...doc, next_slot });
  }

  const limit = 10;
  const pageNum = Math.max(1, Number(page) || 1);
  const total = enriched.length;
  const data = enriched.slice((pageNum - 1) * limit, pageNum * limit);
  res.json({ data, total, page: pageNum, totalPages: Math.max(1, Math.ceil(total / limit)) });
}));

router.get('/doctors/:id', asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    'SELECT d.*, u.name, u.email, u.phone, u.is_active FROM doctors d JOIN users u ON d.user_id = u.id WHERE d.id=$1',
    [req.params.id]
  );
  if (!rows.length) throw new AppError('Doctor not found', 404);
  const doc = rows[0];
  const { rows: reviews } = await pool.query(
    'SELECT r.*, u.name AS patient_name FROM reviews r JOIN patients p ON r.patient_id=p.id JOIN users u ON p.user_id=u.id WHERE r.doctor_id=$1 ORDER BY r.created_at DESC',
    [doc.id]
  );
  const next_slot = doc.is_available && doc.is_active ? await findNextSlot(doc, 0, 7) : null;
  res.json({ ...doc, next_slot, reviews });
}));

router.get('/doctors/:id/slots', asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new AppError('Valid date (YYYY-MM-DD) is required', 400);
  const { rows } = await pool.query('SELECT * FROM doctors WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Doctor not found', 404);
  const doc = rows[0];
  const { rows: booked } = await pool.query(
    "SELECT slot_time FROM appointments WHERE doctor_id=$1 AND appointment_date=$2 AND status <> 'CANCELLED'",
    [doc.id, date]
  );
  const bookedSet = new Set(booked.map((b) => b.slot_time));
  const result = computeSlotsForDate(doc.timings, doc.weekly_off, date, bookedSet);
  res.json({ date, weekly_off: doc.weekly_off, ...result });
}));

router.get('/doctors/:id/calendar', asyncHandler(async (req, res) => {
  const { month } = req.query;
  if (!month || !/^\d{4}-\d{2}$/.test(month)) throw new AppError('Valid month (YYYY-MM) is required', 400);
  const { rows } = await pool.query('SELECT * FROM doctors WHERE id=$1', [req.params.id]);
  if (!rows.length) throw new AppError('Doctor not found', 404);
  const doc = rows[0];
  const [yr, mo] = month.split('-').map(Number);
  const daysInMonth = new Date(yr, mo, 0).getDate();
  const dates = Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const { rows: booked } = await pool.query(
    "SELECT appointment_date::text AS dt, slot_time FROM appointments WHERE doctor_id=$1 AND appointment_date >= $2::date AND appointment_date <= $3::date AND status <> 'CANCELLED'",
    [doc.id, dates[0], dates[dates.length - 1]]
  );
  const map = new Map();
  for (const b of booked) {
    if (!map.has(b.dt)) map.set(b.dt, new Set());
    map.get(b.dt).add(b.slot_time);
  }
  const result = dates.map((dt) => {
    const info = computeSlotsForDate(doc.timings, doc.weekly_off, dt, map.get(dt) || new Set());
    const availableCount = info.slots.filter((s) => s.available).length;
    return { date: dt, isOff: info.isOff, isPast: info.isPastDate, fullyBooked: !info.isOff && !info.isPastDate && availableCount === 0, availableCount };
  });
  res.json({ month, weekly_off: doc.weekly_off, days: result });
}));

router.post('/doctors/:id/reviews', authenticate, authorize('PATIENT'), asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const rVal = Number(rating);
  if (!rVal || rVal < 1 || rVal > 5) throw new AppError('Rating must be between 1 and 5', 400);
  const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
  if (!p.rows.length) throw new AppError('Patient profile not found', 404);
  const completed = await pool.query(
    "SELECT id FROM appointments WHERE doctor_id=$1 AND patient_id=$2 AND status='COMPLETED' LIMIT 1",
    [req.params.id, p.rows[0].id]
  );
  if (!completed.rows.length) throw new AppError('Only patients who completed a visit can review this doctor', 403);
  const { rows } = await pool.query(
    'INSERT INTO reviews(doctor_id,patient_id,rating,comment) VALUES($1,$2,$3,$4) RETURNING *',
    [req.params.id, p.rows[0].id, rVal, comment || '']
  );
  await pool.query(
    'UPDATE doctors SET rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM reviews WHERE doctor_id=$1), rating) WHERE id=$1',
    [req.params.id]
  );
  res.status(201).json(rows[0]);
}));

export default router;
