import express from 'express';
import { pool } from '../db.js';
import { AppError, asyncHandler } from '../utils/errors.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { toLocalDateStr } from '../utils/slots.js';

const router = express.Router();

router.get('/dashboard/patient', authenticate, authorize('PATIENT'), asyncHandler(async (req, res) => {
  const p = await pool.query('SELECT id FROM patients WHERE user_id=$1', [req.user.id]);
  if (!p.rows.length) throw new AppError('Patient profile not found', 404);
  const pid = p.rows[0].id;
  const todayStr = toLocalDateStr(new Date());

  const [upRes, rxRes, labRes, spendRes, nextRes, recentRes, pendingOrdRes] = await Promise.all([
    pool.query("SELECT COUNT(*)::int AS c FROM appointments WHERE patient_id=$1 AND status='CONFIRMED' AND appointment_date >= $2", [pid, todayStr]),
    pool.query('SELECT COUNT(*)::int AS c FROM prescriptions WHERE patient_id=$1', [pid]),
    pool.query("SELECT COUNT(*)::int AS c FROM lab_bookings WHERE patient_id=$1 AND status='REPORT_READY'", [pid]),
    pool.query("SELECT COALESCE(SUM(total_amount),0)::numeric AS total FROM orders WHERE patient_id=$1 AND status <> 'CANCELLED' AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())", [pid]),
    pool.query(
      `SELECT a.*, a.appointment_date::text AS appointment_date, du.name AS doctor_name, d.specialization, d.consultation_fee
       FROM appointments a JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id
       WHERE a.patient_id=$1 AND a.status='CONFIRMED' AND a.appointment_date >= $2
       ORDER BY a.appointment_date ASC, a.slot_time ASC LIMIT 1`,
      [pid, todayStr]
    ),
    pool.query(
      `SELECT a.*, a.appointment_date::text AS appointment_date, du.name AS doctor_name, d.specialization, pr.id AS prescription_id
       FROM appointments a JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id LEFT JOIN prescriptions pr ON pr.appointment_id=a.id
       WHERE a.patient_id=$1 AND (a.status='COMPLETED' OR a.appointment_date < $2)
       ORDER BY a.appointment_date DESC, a.slot_time DESC LIMIT 5`,
      [pid, todayStr]
    ),
    pool.query("SELECT COUNT(*)::int AS c FROM orders WHERE patient_id=$1 AND status='PENDING'", [pid])
  ]);

  const notifications = upRes.rows[0].c + labRes.rows[0].c + pendingOrdRes.rows[0].c;
  res.json({
    upcomingCount: upRes.rows[0].c,
    activePrescriptions: rxRes.rows[0].c,
    labsReady: labRes.rows[0].c,
    medicineSpendMonth: Number(spendRes.rows[0].total),
    nextAppointment: nextRes.rows[0] || null,
    recentVisits: recentRes.rows,
    notificationCount: notifications
  });
}));

router.get('/dashboard/doctor', authenticate, authorize('DOCTOR'), asyncHandler(async (req, res) => {
  const d = await pool.query('SELECT id FROM doctors WHERE user_id=$1', [req.user.id]);
  if (!d.rows.length) throw new AppError('Doctor profile not found', 404);
  const did = d.rows[0].id;
  const todayStr = toLocalDateStr(new Date());

  const [queueRes, rxCountRes, totalApptsRes] = await Promise.all([
    pool.query(
      `SELECT a.*, a.appointment_date::text AS appointment_date, pu.name AS patient_name, pu.phone AS patient_phone, p.age, p.gender, p.blood_group, p.allergies, pr.id AS prescription_id
       FROM appointments a JOIN patients p ON a.patient_id=p.id JOIN users pu ON p.user_id=pu.id LEFT JOIN prescriptions pr ON pr.appointment_id=a.id
       WHERE a.doctor_id=$1 AND a.appointment_date=$2 AND a.status <> 'CANCELLED'
       ORDER BY a.slot_time ASC`,
      [did, todayStr]
    ),
    pool.query('SELECT COUNT(*)::int AS c FROM prescriptions WHERE doctor_id=$1', [did]),
    pool.query("SELECT COUNT(*)::int AS c FROM appointments WHERE doctor_id=$1 AND status='CONFIRMED' AND appointment_date >= $2", [did, todayStr])
  ]);

  const queue = queueRes.rows;
  const completedToday = queue.filter((q) => q.status === 'COMPLETED').length;
  const pendingToday = queue.filter((q) => q.status === 'CONFIRMED').length;

  res.json({
    todayCount: queue.length,
    completedToday,
    pendingToday,
    totalPrescriptions: rxCountRes.rows[0].c,
    upcomingTotal: totalApptsRes.rows[0].c,
    notificationCount: pendingToday,
    queue
  });
}));

router.get('/dashboard/pharmacist', authenticate, authorize('PHARMACIST', 'ADMIN'), asyncHandler(async (_req, res) => {
  const [lowRes, outExpRes, pendOrdRes, pendLabRes, lowList, pendOrders] = await Promise.all([
    pool.query('SELECT COUNT(*)::int AS c FROM medicines WHERE is_active=TRUE AND stock > 0 AND stock < 10'),
    pool.query('SELECT COUNT(*)::int AS c FROM medicines WHERE is_active=TRUE AND (stock = 0 OR expiry_date < CURRENT_DATE)'),
    pool.query("SELECT COUNT(*)::int AS c FROM orders WHERE status='PENDING'"),
    pool.query("SELECT COUNT(*)::int AS c FROM lab_bookings WHERE status <> 'REPORT_READY'"),
    pool.query("SELECT *, expiry_date::text AS expiry_date FROM medicines WHERE is_active=TRUE AND (stock < 10 OR expiry_date < CURRENT_DATE) ORDER BY stock ASC LIMIT 8"),
    pool.query(
      `SELECT o.*, pu.name AS patient_name FROM orders o JOIN patients p ON o.patient_id=p.id JOIN users pu ON p.user_id=pu.id
       WHERE o.status='PENDING' ORDER BY o.created_at ASC LIMIT 8`
    )
  ]);
  res.json({
    lowStockCount: lowRes.rows[0].c,
    outOrExpiredCount: outExpRes.rows[0].c,
    pendingOrdersCount: pendOrdRes.rows[0].c,
    pendingLabsCount: pendLabRes.rows[0].c,
    notificationCount: pendOrdRes.rows[0].c + lowRes.rows[0].c,
    lowStockList: lowList.rows,
    pendingOrders: pendOrders.rows
  });
}));

export default router;
